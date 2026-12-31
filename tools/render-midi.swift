// Plays a MIDI file through macOS's built-in synthesiser into a WAV file, faster than real time.
//   swift tools/render-midi.swift input.mid output.wav
import AudioToolbox
import Foundation

func check(_ status: OSStatus, _ step: String) {
    guard status == noErr else {
        FileHandle.standardError.write("\(step) failed: \(status)\n".data(using: .utf8)!)
        exit(1)
    }
}

let arguments = CommandLine.arguments
guard arguments.count == 3 else {
    print("Usage: swift render-midi.swift input.mid output.wav")
    exit(1)
}
let secondsToRender = 35.0
let sampleRate = 44_100.0
let framesPerSlice: UInt32 = 512

var sequence: MusicSequence?
check(NewMusicSequence(&sequence), "Creating the sequence")
check(
    MusicSequenceFileLoad(sequence!, URL(fileURLWithPath: arguments[1]) as CFURL, .midiType, []),
    "Reading the MIDI file")

var graph: AUGraph?
var synthNode = AUNode()
var outputNode = AUNode()
var synthDescription = AudioComponentDescription(
    componentType: kAudioUnitType_MusicDevice, componentSubType: kAudioUnitSubType_DLSSynth,
    componentManufacturer: kAudioUnitManufacturer_Apple, componentFlags: 0, componentFlagsMask: 0)
var outputDescription = AudioComponentDescription(
    componentType: kAudioUnitType_Output, componentSubType: kAudioUnitSubType_GenericOutput,
    componentManufacturer: kAudioUnitManufacturer_Apple, componentFlags: 0, componentFlagsMask: 0)
check(NewAUGraph(&graph), "Creating the graph")
check(AUGraphAddNode(graph!, &synthDescription, &synthNode), "Adding the synth")
check(AUGraphAddNode(graph!, &outputDescription, &outputNode), "Adding the output")
check(AUGraphConnectNodeInput(graph!, synthNode, 0, outputNode, 0), "Connecting")
check(AUGraphOpen(graph!), "Opening the graph")

var output: AudioUnit?
check(AUGraphNodeInfo(graph!, outputNode, nil, &output), "Finding the output")
var format = AudioStreamBasicDescription(
    mSampleRate: sampleRate, mFormatID: kAudioFormatLinearPCM,
    mFormatFlags: kAudioFormatFlagIsSignedInteger | kAudioFormatFlagIsPacked,
    mBytesPerPacket: 4, mFramesPerPacket: 1, mBytesPerFrame: 4, mChannelsPerFrame: 2,
    mBitsPerChannel: 16, mReserved: 0)
check(
    AudioUnitSetProperty(
        output!, kAudioUnitProperty_StreamFormat, kAudioUnitScope_Output, 0, &format,
        UInt32(MemoryLayout.size(ofValue: format))), "Setting the format")
check(AUGraphInitialize(graph!), "Starting the graph")
check(MusicSequenceSetAUGraph(sequence!, graph), "Attaching the sequence")

var player: MusicPlayer?
check(NewMusicPlayer(&player), "Creating the player")
check(MusicPlayerSetSequence(player!, sequence), "Loading the player")
check(MusicPlayerPreroll(player!), "Preparing the player")
check(MusicPlayerStart(player!), "Starting the player")

var file: ExtAudioFileRef?
check(
    ExtAudioFileCreateWithURL(
        URL(fileURLWithPath: arguments[2]) as CFURL, kAudioFileWAVEType, &format, nil,
        AudioFileFlags.eraseFile.rawValue, &file), "Creating the WAV file")

let samples = UnsafeMutableRawPointer.allocate(byteCount: Int(framesPerSlice) * 4, alignment: 16)
var time = AudioTimeStamp()
time.mFlags = .sampleTimeValid
while time.mSampleTime < secondsToRender * sampleRate {
    var buffers = AudioBufferList(
        mNumberBuffers: 1,
        mBuffers: AudioBuffer(
            mNumberChannels: 2, mDataByteSize: framesPerSlice * 4, mData: samples))
    var flags = AudioUnitRenderActionFlags()
    check(AudioUnitRender(output!, &flags, &time, 0, framesPerSlice, &buffers), "Rendering")
    check(ExtAudioFileWrite(file!, framesPerSlice, &buffers), "Writing")
    time.mSampleTime += Double(framesPerSlice)
}
MusicPlayerStop(player!)
check(ExtAudioFileDispose(file!), "Finishing the WAV file")
