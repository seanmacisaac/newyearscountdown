interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  hue: number;
}

const GRAVITY = 0.05;
const SPARKS_PER_BURST = 90;
const FRAMES_BETWEEN_BURSTS = 28;

export function startFireworks(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  let sparks: Spark[] = [];
  let frame = 0;
  let request = 0;

  const burst = () => {
    const x = canvas.width * (0.1 + Math.random() * 0.8);
    const y = canvas.height * (0.1 + Math.random() * 0.5);
    const hue = Math.random() * 360;
    const power = canvas.height / 160;
    for (let i = 0; i < SPARKS_PER_BURST; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.sqrt(Math.random()) * power;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: 0,
        life: 60 + Math.random() * 50,
        hue: hue + Math.random() * 50,
      });
    }
  };

  const draw = () => {
    if (
      canvas.width !== canvas.clientWidth ||
      canvas.height !== canvas.clientHeight
    ) {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    }
    if (frame++ % FRAMES_BETWEEN_BURSTS === 0) burst();
    context.clearRect(0, 0, canvas.width, canvas.height);
    sparks = sparks.filter((spark) => ++spark.age < spark.life);
    for (const spark of sparks) {
      spark.vy += GRAVITY;
      spark.vx *= 0.985;
      spark.vy *= 0.985;
      spark.x += spark.vx;
      spark.y += spark.vy;
      context.fillStyle = `hsl(${spark.hue} 100% 65% / ${1 - spark.age / spark.life})`;
      context.fillRect(spark.x - 2, spark.y - 2, 5, 5);
    }
    request = requestAnimationFrame(draw);
  };
  draw();
  return () => cancelAnimationFrame(request);
}
