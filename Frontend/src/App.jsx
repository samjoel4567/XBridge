import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Welcome from './components/pages/welcome/welcome.jsx';
import Login from './components/pages/login/login.jsx';
import Onboarding from './components/pages/onboard/onboarding.jsx';
import Processing from './components/pages/processing/processing.jsx';
import Hero from './components/pages/hero/hero.jsx';
import Dashboard from './components/pages/dashboard/dashboard.jsx';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Onboarding />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/processing" element={<Processing />} />
        <Route path="/dna" element={<Hero />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  );
}

export default App;

