import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Loginwallet from "./components/Login"; // import the component
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import WalletDashboard from "./components/WalletDashboard";
import WalletSetup from "./pages/WalletSetup";
import UnlockWallet from "./pages/UnlockWallet";

import { useWallet } from "./context/WalletContext";
import { checkAuth } from "./authSlice";

const App = () => {
  const dispatch = useDispatch();

  const { isAuthenticated, loading: authLoading } = useSelector(
    (state) => state.auth
  );

  const { wallet, locked, loading: walletLoading } = useWallet();

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  if (authLoading || walletLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <Routes>

      {/* ================= PUBLIC ================= */}
      {!isAuthenticated && (
        <>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </>
      )}

      {/* ================= AUTHENTICATED ================= */}
{isAuthenticated && (
  <>
    {/* Unlock wallet if it's locked */}
    {wallet && locked && (
      <Route path="/unlock" element={<UnlockWallet />} />
    )}

    {/* Wallet setup (first time only) */}
    {!wallet && (
      <Route path="/wallet-setup" element={<Loginwallet />} />
    )}

    {/* Dashboard */}
    <Route
      path="/dashboard"
      element={
        wallet && !locked ? <WalletDashboard /> : <Navigate to={wallet ? "/unlock" : "/wallet-setup"} replace />
      }
    />

    {/* Default */}
    <Route path="*" element={<Navigate to={wallet ? "/dashboard" : "/wallet-setup"} replace />} />
  </>
)}


    </Routes>
  );
};

export default App;
