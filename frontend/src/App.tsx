import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { WalletProvider } from './context/WalletContext';
import Layout from './components/Layout';
import RegisterProduct from './pages/RegisterProduct';
import TransferProduct from './pages/TransferProduct';
import ViewProduct from './pages/ViewProduct';
import AssignRole from './pages/AssignRole';
import './App.css';

function App() {
  return (
    <Router>
      <WalletProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/roles" replace />} />
            <Route path="/roles" element={<AssignRole />} />
            <Route path="/register" element={<RegisterProduct />} />
            <Route path="/transfer" element={<TransferProduct />} />
            <Route path="/view" element={<ViewProduct />} />
          </Routes>
        </Layout>
      </WalletProvider>
    </Router>
  );
}

export default App;
