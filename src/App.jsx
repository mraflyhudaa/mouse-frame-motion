import './index.css'
import ImageSequenceParallax from './components/ImageSequenceParallax'

const frameImages = Array.from({ length: 20 }, (_, i) => {
  const frameNumber = String(i + 1).padStart(4, '0');
  return new URL(`./assets/${frameNumber}.jpg`, import.meta.url).href;
});

function App() {
  return <ImageSequenceParallax images={frameImages} />;
}

export default App
