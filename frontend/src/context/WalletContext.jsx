import React, { createContext, useState, useContext, useEffect } from 'react';
import { createWalletFromMnemonic } from '../services/wallet';
import { useDispatch } from 'react-redux';
import { logoutUser } from '../authSlice.js';
import { useNavigate } from "react-router-dom";

const WalletContext = createContext(null);

export const WalletProvider = ({ children }) => {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false); // 🔒 track if wallet is locked
  const [existingWallet, setExistingWallet] = useState(null); // track user's original wallet
  const dispatch = useDispatch();

  // Load wallet from localStorage on app start
  useEffect(() => {
    try {
      const savedWallet = localStorage.getItem('cryptoWallet');
      if (savedWallet) {
        const parsedWallet = JSON.parse(savedWallet);
        setWallet(parsedWallet);
        setExistingWallet(parsedWallet); // store original wallet
        setLocked(false);
        console.log("Wallet loaded:", parsedWallet);
      }
    } catch (error) {
      console.error("Failed to parse wallet from localStorage", error);
      localStorage.removeItem('cryptoWallet');
    }
    setLoading(false);
  }, []);

  // Create/import a wallet
  const login = async (mnemonic, isNewWallet = false) => {
    setLoading(true);

    const newWallet = await createWalletFromMnemonic(mnemonic);

    // Check if a wallet already exists
    if (existingWallet && !isNewWallet) {
      // Validate mnemonic against existing wallet
      if (newWallet.ethereum.address !== existingWallet.ethereum.address) {
        setLoading(false);
        throw new Error(
          "This mnemonic does not match your existing wallet. " +
          "If you want to create a new wallet, use the 'Create New Wallet' option."
        );
      }
    }

    // Login successful
    setWallet(newWallet);
    localStorage.setItem('cryptoWallet', JSON.stringify(newWallet));
    setLocked(false);

    // If no existing wallet, store it as the original wallet
    if (!existingWallet) {
      setExistingWallet(newWallet);
    }

    setLoading(false);
  };

  // Lock wallet (keeps it in localStorage)
  const navigate = useNavigate();

  const lockWallet = () => {
    if (wallet) {
      console.log("Wallet locked");
      setLocked(true);
      setWallet(null); // remove from state but keep in localStorage

    }
  };

  // Unlock wallet (after password verification)
  const unlockWallet = () => {
    const savedWallet = localStorage.getItem('cryptoWallet');
    if (savedWallet) {
      const parsedWallet = JSON.parse(savedWallet);
      setWallet(parsedWallet);
      setLocked(false);
      console.log("Wallet unlocked:", parsedWallet);
    } else {
      console.log("No wallet found in localStorage!");
    }
  };

  // Logout (clear everything)
  const logout = () => {
    dispatch(logoutUser());
    setWallet(null);
    setLocked(false);
    localStorage.removeItem('cryptoWallet');
    console.log("Wallet logged out");
  };

  return (
    <WalletContext.Provider
      value={{
        wallet,
        loading,
        locked,
        login,
        logout,
        lockWallet,
        unlockWallet,
        existingWallet, // expose for UI logic
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

// Custom hook for easy access
export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
};
