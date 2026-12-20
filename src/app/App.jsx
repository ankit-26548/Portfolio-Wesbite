import HeroSection from '../sections/HeroSection'
import StudioPage from '../sections/StudioPage'
import AssistantWidget from '../components/AssistantWidget'

function App() {
  const navigate = (path) => document.querySelector(path === '/work' ? '#work' : '#top')?.scrollIntoView({ behavior: 'smooth' })
  return <main><HeroSection onNavigate={navigate} /><StudioPage onNavigate={navigate} /><AssistantWidget /></main>
}
export default App
