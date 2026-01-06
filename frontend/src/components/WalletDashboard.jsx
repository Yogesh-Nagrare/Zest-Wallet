import React, { useEffect, useState, useCallback } from 'react';
import { useWallet } from '../context/WalletContext';
import AssetCard from './AssetCard.jsx';
import { getEthBalance, getSolBalance, getBtcBalance } from '../services/blockchain';
import { 
  RefreshCw, 
  Lock, 
  Eye, 
  EyeOff, 
  Search,
  ChevronDown,
  TrendingUp,
  Download
} from 'lucide-react';

function WalletDashboard() {
    const { wallet, logout, lockWallet } = useWallet();
    const [balances, setBalances] = useState({ eth: '0', sol: '0', btc: '0' });
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [showMnemonic, setShowMnemonic] = useState(false);

    const fetchBalances = useCallback(async () => {
        if (!wallet || !wallet.ethereum || !wallet.bitcoin || !wallet.solana) return;
        setIsRefreshing(true);
        try {
            const [eth, sol, btc] = await Promise.all([
                getEthBalance(wallet.ethereum.address),
                getSolBalance(wallet.solana.address),
                getBtcBalance(wallet.bitcoin.address)
            ]);
            setBalances({ eth, sol, btc });
        } catch (error) {
            console.error("Failed to fetch balances:", error);
        } finally {
            setIsRefreshing(false);
        }
    }, [wallet]);

    useEffect(() => {
        fetchBalances();
        const interval = setInterval(fetchBalances, 60000);
        return () => clearInterval(interval);
    }, [fetchBalances]);

    if (!wallet || !wallet.ethereum || !wallet.bitcoin || !wallet.solana) {
        return <div className="min-h-screen bg-[#020817] text-white flex items-center justify-center">Loading...</div>;
    }

    const coins = [
        { name: 'Ethereum', symbol: 'ETH', ...wallet.ethereum },
        { name: 'Solana', symbol: 'SOL', ...wallet.solana },
        { name: 'Bitcoin', symbol: 'BTC', ...wallet.bitcoin },
    ];

    return (
        <div className="min-h-screen bg-[#020817] text-slate-200 font-sans pb-20">
            <div className="max-w-6xl mx-auto px-6 pt-8">
                {/* Top Nav */}
                <header className="flex justify-between items-center mb-10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20">
                            <span className="text-white font-black text-xl italic text-shadow-sm">Z</span>
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-white">Zenith</h1>
                    </div>
                    <div className="flex items-center gap-6">
                        <button onClick={fetchBalances} className="text-slate-400 hover:text-white transition-colors">
                            <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
                        </button>
                        <button onClick={lockWallet} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                            <Lock className="w-5 h-5" />
                            <span className="text-sm font-medium">Lock</span>
                        </button>
                    </div>
                </header>

                {/* Main Portfolio Card */}
                <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-10 mb-12 shadow-2xl shadow-blue-900/40">
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 text-blue-100/80 mb-4">
                            <span className="text-sm font-bold uppercase tracking-widest">Total Portfolio</span>
                            <Eye className="w-4 h-4 cursor-pointer" />
                        </div>
                        <h2 className="text-6xl font-black text-white mb-10 leading-tight">$9,982.26</h2>
                        
                        <div className="flex flex-col sm:flex-row gap-4 max-w-2xl">
                            <button className="flex-1 bg-white text-blue-700 h-14 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-50 transition-all active:scale-[0.98]">
                                <TrendingUp className="w-5 h-5" /> Send
                            </button>
                            <button className="flex-1 bg-white/10 text-white h-14 rounded-2xl font-bold border border-white/20 flex items-center justify-center gap-2 hover:bg-white/20 transition-all active:scale-[0.98]">
                                <Download className="w-5 h-5" /> Receive
                            </button>
                        </div>
                    </div>
                    {/* Background Decorative Chart Line */}
                    <svg className="absolute right-[-20px] bottom-[-20px] opacity-20 w-1/2" viewBox="0 0 200 100">
                        <path d="M0 80 Q 40 10 80 50 T 160 30 T 200 60" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" />
                    </svg>
                </div>

                {/* Dashboard Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    {/* Left Column: Assets */}
                    <div className="lg:col-span-5">
                        <h3 className="text-xl font-bold text-white mb-6">Assets</h3>
                        <div className="space-y-4">
                            {coins.map(coin => (
                                <AssetCard
                                    key={coin.symbol}
                                    coin={coin}
                                    balance={balances[coin.symbol.toLowerCase()]}
                                    onTransactionSuccess={fetchBalances}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Right Column: Activity */}
                    <div className="lg:col-span-7">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-white">Activity</h3>
                        </div>
                        
                        <div className="flex gap-3 mb-8">
                            <div className="relative flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                                <input 
                                    type="text" 
                                    placeholder="Search address or TxID..." 
                                    className="w-full bg-[#0f172a] border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                                />
                            </div>
                            <button className="bg-[#0f172a] border border-slate-800 rounded-xl px-4 py-3 flex items-center gap-2 text-sm font-medium hover:border-slate-700">
                                All Chains <ChevronDown className="w-4 h-4 text-slate-500" />
                            </button>
                        </div>

                        {/* Empty State */}
                        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-800/50 rounded-[2.5rem]">
                            <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mb-4 text-slate-700">
                                <Search className="w-8 h-8" />
                            </div>
                            <p className="text-slate-500 font-medium italic">No transactions found</p>
                        </div>
                    </div>
                </div>

                {/* Recovery Phrase Section (Simplified/Hidden) */}
                <div className="mt-20 pt-10 border-t border-slate-900">
                    <button 
                        onClick={() => setShowMnemonic(!showMnemonic)}
                        className="text-xs font-bold text-slate-600 hover:text-slate-400 tracking-widest uppercase transition-colors"
                    >
                        {showMnemonic ? 'Hide Secret Phrase' : 'Show Secret Phrase'}
                    </button>
                    {showMnemonic && (
                        <div className="mt-4 p-6 bg-red-950/20 border border-red-900/30 rounded-2xl text-center">
                            <p className="font-mono text-sm text-red-400 break-words">{wallet.mnemonic}</p>
                        </div>
                    )}
                </div>
            </div>

            <footer className="mt-12 text-center text-xs text-slate-600">
                © 2024 Zenith Wallet. All cryptographic operations occur in-browser.
            </footer>
        </div>
    );
}

export default WalletDashboard;