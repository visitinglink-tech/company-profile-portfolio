import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import AdminPanel from './components/AdminPanel';
import Login from './pages/Login';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center flex flex-col items-center space-y-2">
          <div className="w-48 h-48">
            <DotLottieReact
              src="/lottiefile/Horse%20Run.lottie"
              loop
              autoplay
            />
          </div>
          <p className="text-slate-300 text-sm tracking-wide">Loading...</p>
        </div>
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
