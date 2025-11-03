import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LotteryPage from './pages/LotteryPage';
import AdminPage from './pages/AdminPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LotteryPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </Router>
  );
}

export default App;
