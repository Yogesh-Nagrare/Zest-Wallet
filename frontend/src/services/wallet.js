import * as bip39 from 'bip39';
import { ethers } from 'ethers';
import * as bitcoin from 'bitcoinjs-lib';
import { BIP32Factory } from 'bip32';
import * as ecc from 'tiny-secp256k1';
import { Keypair } from '@solana/web3.js';
import { derivePath } from 'ed25519-hd-key';
import bs58 from 'bs58';

const bip32 = BIP32Factory(ecc);

export function generateMnemonic() {
  return bip39.generateMnemonic();
}

export async function createWalletFromMnemonic(mnemonic) {
  const seed = await bip39.mnemonicToSeed(mnemonic);
  const ethereumWallet = deriveEthereumWallet(seed);
  const bitcoinWallet = deriveBitcoinWallet(seed);
  const solanaWallet = deriveSolanaWallet(seed);
  return {
    mnemonic,
    ethereum: ethereumWallet,
    bitcoin: bitcoinWallet,
    solana: solanaWallet,
  };
}

function deriveEthereumWallet(seed) {
  const ethPath = "m/44'/60'/0'/0/0";
  const rootNode = ethers.HDNodeWallet.fromSeed(seed);//
  const ethNode = rootNode.derivePath(ethPath);
  return {
    path: ethPath,
    privateKey: ethNode.privateKey,
    publicKey: ethNode.publicKey,
    address: ethNode.address,
  };
}

function deriveBitcoinWallet(seed) {
  const btcPath = "m/44'/0'/0'/0/0";
  const rootNode = bip32.fromSeed(seed);
  const btcNode = rootNode.derivePath(btcPath);
  //bitcoin me abhi tk private ,public key baan gayi abhi public key se public address generate kr  
  const btcAddress = bitcoin.payments.p2pkh({
    pubkey: Buffer.from(btcNode.publicKey),
  }).address;
  return {
    path: btcPath,
    privateKey: btcNode.toWIF(),//to access private key
    publicKey: btcNode.publicKey.toString('hex'),//bitcoin gives pub key in very different format so use convert it to string as hexadecimal format
    address: btcAddress,
  };
}

function deriveSolanaWallet(seed) {
  const solanaPath = "m/44'/501'/0'/0'";
  const solanaDerivedSeed = derivePath(solanaPath, seed).key;
  const solanaKeypair = Keypair.fromSeed(solanaDerivedSeed);
  const solanaAddress = solanaKeypair.publicKey.toBase58();
  const solanaPrivateKey = bs58.encode(solanaKeypair.secretKey);
  return {
    path: solanaPath,
    privateKey: solanaPrivateKey,
    publicKey: solanaAddress,
    address: solanaAddress,
  };
}

// import * as bip39 from 'bip39';
// import {ethers} from 'ethers';
// import * as bitcoin from 'bitcoinjs-lib';
// import BIP32Factory, {BIP32factory} from 'bip32';
// import * as ecc from 'tiny-secp256k1'; // bitcoin derive ke liye engine
// import { Keypair } from '@solana/web3.js';
// import { derivePath } from 'ed25519-hd-key';
// import bs58 from 'bs58';

// const bip32 = BIP32Factory(ecc);

// export function generateMnemonic() {
//     return bip32.generateMnemonic();
// }

// export async function createWalletFromMnemonic(mnemonic) {
//     // mnemonic (words) ko cryptographic seed (binary number) me convert kar rahi hai.512bits
//     const seed = await bip39.mnemonicToSeed(mnemonic);
//     const ethereumWallet = deriveEthereumWallet(seed);
//     const bitcoinWallet = deriveBitcoinWallet(seed);
//     const solanaWallet = deriveSolanaWallet(seed);
//     return {
//         mnemonic,
//         ethereum: ethereumWallet,
//         bitcoim: bitcoinWallet,
//         solana: solanaWallet,
//     };
// }

// function deriveEthereumWallet(seed) {
//   const ethPath = "m/44'/60'/0'/0/0";
//   const rootNode = ethers.HDNodeWallet.fromSeed(seed);//master priv key which generate private key ,public key and address
//   const ethNode = rootNode.derivePath(ethPath);//derive to get data of priv and pblic key and address
//   return {
//     path: ethPath,
//     privateKey: ethNode.privateKey,
//     publicKey: ethNode.publicKey,
//     address: ethNode.address,
//   };
// }

// function deriveBitcoinWallet(seed) {
//   const btcPath = "m/44'/0'/0'/0/0";
//   const rootNode = bip32.fromSeed(seed);
//   const btcNode = rootNode.derivePath(btcPath);
//   //bitcoin me abhi tk private ,public key baan gayi abhi public key se public address generate kr  
//   const btcAddress = bitcoin.payments.p2pkh({
//     pubkey: Buffer.from(btcNode.publicKey),
//   }).address;
//   return {
//     path: btcPath,
//     privateKey: btcNode.toWIF(),//to access private key
//     publicKey: btcNode.publicKey.toString('hex'),//bitcoin gives pub key in very different format so use convert it to string as hexadecimal format
//     address: btcAddress,
//   };
// }

// function deriveSolanaWallet(seed) {
//   const solanaPath = "m/44'/501'/0'/0'";
//   //solana do not need master private key to generate pub,private key
//   //it generate key from direct seed
//   const solanaDerivedSeed = derivePath(solanaPath, seed).key;//follow its path and create keys
//   const solanaKeypair = Keypair.fromSeed(solanaDerivedSeed);//derive keypair like private-public key
//   const solanaAddress = solanaKeypair.publicKey.toBase58();
//   const solanaPrivateKey = bs58.encode(solanaKeypair.secretKey);
//   return {
//     path: solanaPath,
//     privateKey: solanaPrivateKey,
//     publicKey: solanaAddress,
//     address: solanaAddress,
//   };
// }