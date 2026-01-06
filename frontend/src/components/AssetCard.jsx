import React, { useState } from 'react';
import * as blockchain from '../services/blockchain';
import { Connection } from '@solana/web3.js';
import { Copy, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function AssetCard({ coin, balance, onTransactionSuccess }) {
    if (!coin) return null;

    const [recipient, setRecipient] = useState('');
    const [amount, setAmount] = useState('');
    const [sending, setSending] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);

    const coinColors = {
        ETH: "bg-blue-900/40 text-blue-400",
        BTC: "bg-orange-900/40 text-orange-400",
        SOL: "bg-emerald-900/40 text-emerald-400"
    };

    const handleSend = async (e) => {
        e.stopPropagation();
        e.preventDefault();
        setSending(true);
        setMessage('');
        setError('');
        try {
            if (coin.symbol === 'ETH' || coin.symbol === 'BTC') {
                const txHash = coin.symbol === 'ETH'
                    ? await blockchain.sendEth(coin.privateKey, recipient, amount)
                    : await blockchain.sendBtc(coin.privateKey, recipient, parseFloat(amount));
                
                setMessage(`Success! Tx: ${txHash.substring(0, 10)}...`);
                resetFormAndRefresh();
            } else if (coin.symbol === 'SOL') {
                const signature = await blockchain.sendSol(coin.privateKey, recipient, parseFloat(amount));
                setMessage(`Transaction sent! Confirming...`);
                await pollForSolanaConfirmation(signature);
            }
        } catch (err) {
            setError(`Error: ${err.message}`);
            setSending(false);
        }
    };
    
    const pollForSolanaConfirmation = async (signature) => {
        const solscanLink = `https://solscan.io/tx/${signature}`;
        const connection = new Connection(blockchain.SOL_RPC_URL); 
        let confirmed = false;
        for (let i = 0; i < 30; i++) {
            const status = await connection.getSignatureStatus(signature, { searchTransactionHistory: true });
            if (status && status.value && (status.value.confirmationStatus === 'confirmed' || status.value.confirmationStatus === 'finalized')) {
                setMessage(<span>Success! <a href={solscanLink} target="_blank" rel="noopener noreferrer" className="underline font-bold">View</a></span>);
                confirmed = true;
                resetFormAndRefresh();
                break;
            }
            await sleep(2000);
        }
        if (!confirmed) {
            setError(<span>Confirmation timed out. <a href={solscanLink} target="_blank" rel="noopener noreferrer" className="underline">Check</a></span>);
            setSending(false);
        }
    };

    const resetFormAndRefresh = () => {
        setRecipient('');
        setAmount('');
        setSending(false);
        if (onTransactionSuccess) onTransactionSuccess();
    };

    const copyToClipboard = (e, text) => {
        e.stopPropagation();
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    return (
        <div 
            onClick={() => setIsExpanded(!isExpanded)}
            className="group bg-[#0f172a] border border-slate-800 rounded-3xl overflow-hidden transition-all duration-300 hover:border-slate-700 cursor-pointer shadow-lg"
        >
            <div className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    {/* Icon */}
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xs ${coinColors[coin.symbol]}`}>
                        {coin.symbol}
                    </div>
                    {/* Name/Address */}
                    <div className="flex flex-col">
                        <span className="text-white font-bold">{coin.name}</span>
                        <div className="flex items-center gap-2 group/addr" onClick={(e) => copyToClipboard(e, coin.address)}>
                            <span className="text-[10px] font-mono text-slate-500 truncate w-24">
                                {coin.address}
                            </span>
                            {copied ? <CheckCircle2 className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3 text-slate-600 group-hover/addr:text-slate-400" />}
                        </div>
                    </div>
                </div>

                {/* Balance */}
                <div className="text-right">
                    <p className="text-white font-black">
                        {balance === null ? <div className="h-4 w-12 bg-slate-800 animate-pulse rounded ml-auto"></div> : parseFloat(balance).toFixed(4)}
                    </p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                        ≈ ${balance ? (balance * 2450.50).toLocaleString() : '0.00'} {/* Mock valuation */}
                    </p>
                </div>
            </div>

            {/* Expandable Send Form */}
            {isExpanded && (
                <div className="px-5 pb-6 pt-2 border-t border-slate-800/50 bg-slate-900/30" onClick={(e) => e.stopPropagation()}>
                    <form onSubmit={handleSend} className="space-y-3 mt-4">
                        <input 
                            type="text" 
                            placeholder="Recipient Address" 
                            value={recipient} 
                            onChange={(e) => setRecipient(e.target.value)} 
                            className="w-full bg-[#020817] border border-slate-800 rounded-xl py-3 px-4 text-xs focus:outline-none focus:border-blue-500"
                            required
                        />
                        <div className="relative">
                            <input 
                                type="text" 
                                placeholder="Amount" 
                                value={amount} 
                                onChange={(e) => setAmount(e.target.value)} 
                                className="w-full bg-[#020817] border border-slate-800 rounded-xl py-3 px-4 text-xs focus:outline-none focus:border-blue-500"
                                required
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-500 uppercase">{coin.symbol}</span>
                        </div>
                        <button 
                            disabled={sending}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                        >
                            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3 h-3" />}
                            {sending ? 'Processing...' : `Confirm Send ${coin.symbol}`}
                        </button>
                    </form>
                    {message && <div className="mt-4 text-[10px] text-emerald-400 bg-emerald-400/10 p-2 rounded-lg text-center font-medium">{message}</div>}
                    {error && <div className="mt-4 text-[10px] text-red-400 bg-red-400/10 p-2 rounded-lg text-center font-medium">{error}</div>}
                </div>
            )}
        </div>
    );
}

export default AssetCard;