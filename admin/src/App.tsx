import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import AdminPanel from './components/AdminPanel';
import Login from './pages/Login';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center">
        <div className="w-48 h-48 brightness-0 invert">
          <DotLottieReact
            src="/lottiefile/Horse%20Run.lottie"
            loop
            autoplay
          />
        </div>
        <p className="text-white text-sm tracking-wide">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <Layout>
      <AdminPanel />
    </Layout>
  );
}

export default App;
