'use client';
import { useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { Program, AnchorProvider, web3 } from '@coral-xyz/anchor';
import { PinataSDK } from 'pinata-web3';
import idl from '../idl/healthcare_secure_exchange.json';

const pinata = new PinataSDK({
  pinataJwt: process.env.NEXT_PUBLIC_PINATA_JWT,
  pinataGateway: process.env.NEXT_PUBLIC_GATEWAY_URL,
});

export default function PatientDashboard() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [status, setStatus] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const uploadAndCreateRecord = async () => {
    if (!wallet.connected || !wallet.publicKey) { setStatus('Connect Wallet'); return; }
    if (!file) { setStatus('No file selected'); return; }
    try {
      setIsProcessing(true);
      setStatus('IPFS Uploading...');
      const upload = await pinata.upload.file(file);
      setStatus('Registering on Solana...');
      const provider = new AnchorProvider(connection, wallet as any, { commitment: 'confirmed' });
      const program = new Program(idl as any, provider);
      const patientRecord = web3.Keypair.generate();
      await program.methods.initializeRecord(upload.IpfsHash).accounts({
          patientRecord: patientRecord.publicKey,
          patient: wallet.publicKey,
          systemProgram: web3.SystemProgram.programId,
      }).signers([patientRecord]).rpc();
      setStatus('Success: Record Immutable');
    } catch (e: any) { setStatus(`Error: ${e.message}`); } finally { setIsProcessing(false); }
  };

  return (
    <div className="bg-[#1e293b] rounded-xl border border-slate-700 shadow-xl overflow-hidden">
      <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-700">
        <h3 className="text-sm font-bold uppercase tracking-widest text-indigo-400">Data Ingestion</h3>
      </div>
      <div className="p-6">
        <label className="block text-xs font-medium text-slate-400 uppercase mb-2">Patient Document</label>
        <div className="relative group border-2 border-dashed border-slate-700 rounded-lg p-6 hover:border-indigo-500 transition-colors text-center cursor-pointer mb-6">
          <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="absolute inset-0 opacity-0 cursor-pointer" />
          <div className="text-slate-500 text-sm">
            {file ? <span className="text-indigo-400 font-medium">{file.name}</span> : "Click to select or drag and drop"}
          </div>
        </div>
        <button 
          onClick={uploadAndCreateRecord}
          disabled={isProcessing}
          className={`w-full py-3 rounded-lg font-bold text-sm transition-all shadow-lg shadow-indigo-500/10 ${isProcessing ? 'bg-slate-700 text-slate-500' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}`}
        >
          {isProcessing ? 'SYSTEM PROCESSING...' : 'GENERATE IMMUTABLE RECORD'}
        </button>
        {status && (
          <div className="mt-4 flex gap-2 items-start p-3 bg-slate-900/50 rounded-md border border-slate-800 font-mono text-[10px] uppercase tracking-tighter">
            <span className="text-indigo-500">STATUS:</span>
            <span className="text-slate-300">{status}</span>
          </div>
        )}
      </div>
    </div>
  );
}