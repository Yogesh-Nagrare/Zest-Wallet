import { useState } from "react";
import { useWallet } from "../context/WalletContext";
import axios from "../utils/axiosClient";
import { useNavigate } from "react-router-dom";

const UnlockWallet = () => {
  const [password, setPassword] = useState("");
  const { unlockWallet } = useWallet();
  const navigate = useNavigate();

  const handleUnlock = async () => {
    try {
      // verify password with backend
      await axios.post("/user/verify-password", { password });

      await unlockWallet();
      navigate("/dashboard");
    } catch {
      alert("Invalid password");
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-20">
      <h2 className="text-xl font-bold mb-4">Unlock Wallet</h2>

      <input
        type="password"
        placeholder="Account Password"
        className="w-full border px-3 py-2 mb-4"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button
        onClick={handleUnlock}
        className="w-full bg-blue-600 text-white py-2 rounded"
      >
        Unlock
      </button>
    </div>
  );
};

export default UnlockWallet;
