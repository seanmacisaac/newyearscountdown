import React from 'react';
import './App.css';
import countriesJSON from './models/countries.json';
import { Country } from './models/Country';
const Timidity = require('timidity')

const player = new Timidity('/midi/');

function App() {
  const countries: Country[] = countriesJSON.countries;
  const [isPlaying, setIsPlaying] = React.useState(false);
  
  return (
    <div className="App">
      <header className="App-header">
        <button onClick={() => { player.pause() }}>Stop</button>
        {countries.sort((a, b) => a.name > b.name ?  1 : -1).map((country) => (
          <p>
            <img src={`/flags/${country.code}.png`} alt={country.code}/>
            <b>{country.name}</b> is in <b>{country.continent}</b> and has New Years at <b>{country.newYearsEastern}</b> Eastern
            <button onClick={() => {
              if (isPlaying) {
                player.pause();
                setIsPlaying(false);
              } else {
                player.load(`/anthems/${country.code}.mid`);
                player.play();
                setIsPlaying(true);
              }}
            }>{isPlaying ? 'Stop' : 'Play Anthem'}</button>
          </p>
        ))}
      </header>
    </div>
  );
}

export default App;
