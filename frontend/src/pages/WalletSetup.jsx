import { useState } from "react";
import { useWallet } from "../context/WalletContext";
import { generateMnemonic } from "../services/wallet";
import { useNavigate } from "react-router";

const WalletSetup = () => {
  const { login } = useWallet(); // This is WalletContext.login
  const [newMnemonic, setNewMnemonic] = useState("");
  const [isImportMode, setIsImportMode] = useState(false); 
  const navigate = useNavigate();

  // FIX: Added async/await so the string appears
  const createWallet = async () => {
    const phrase = await generateMnemonic(); 
    setNewMnemonic(phrase);
    setIsImportMode(false);
  };

  const confirmWallet = async () => {
    if (!newMnemonic) return alert("No phrase found");
    await login(newMnemonic); // Saves to Context and LocalStorage
    navigate("/dashboard");
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded shadow">
      <h2 className="text-xl font-bold mb-4">Wallet Setup</h2>

      {!newMnemonic && !isImportMode ? (
        <div className="space-y-4">
          <button onClick={createWallet} className="w-full bg-blue-600 text-white py-2 rounded">
            Create New Wallet
          </button>
          <button onClick={() => setIsImportMode(true)} className="w-full bg-gray-200 py-2 rounded">
            I already have a phrase
          </button>
        </div>
      ) : isImportMode ? (
        <div>
          <textarea 
            className="w-full border p-2 font-mono" 
            placeholder="Enter 12 words..."
            onChange={(e) => setNewMnemonic(e.target.value)}
          />
          <button onClick={confirmWallet} className="w-full bg-green-600 text-white py-2 mt-2 rounded">
            Import & Continue
          </button>
        </div>
      ) : (
        <>
          <p className="bg-yellow-100 p-4 mt-4 font-mono break-words border-2 border-yellow-400">
            {newMnemonic}
          </p>
          <p className="text-red-500 text-sm mt-2 font-bold">⚠️ Save these words now!</p>
          <button onClick={confirmWallet} className="w-full mt-4 bg-green-600 text-white py-2 rounded">
            I have saved it
          </button>
        </>
      )}
    </div>
  );
};

export default WalletSetup;