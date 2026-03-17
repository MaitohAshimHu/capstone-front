'use client';

import { useEffect, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { Program, AnchorProvider, web3 } from '@coral-xyz/anchor';
import idl from '../idl/healthcare_secure_exchange.json';

export default function RecordViewer() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [records, setRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [doctorInputs, setDoctorInputs] = useState<Record<string, string>>({});

  const GATEWAY_URL = process.env.NEXT_PUBLIC_GATEWAY_URL || "";

  const fetchRecords = async () => {
    if (!wallet.connected || !wallet.publicKey) return;

    try {
      setIsLoading(true);
      const provider = new AnchorProvider(connection, wallet as any, { commitment: 'confirmed' });
      const program = new Program(idl as any, provider);

      const allRecords = await (program.account as any).patientRecord.all();

      // Filter to show records where the wallet is EITHER the patient OR the granted doctor
      const myRecords = allRecords.filter(
        (record: any) => 
          record.account.patient.toString() === wallet.publicKey?.toString() ||
          record.account.doctor.toString() === wallet.publicKey?.toString()
      );

      setRecords(myRecords);
    } catch (error) {
      console.error("Failed to fetch records:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [wallet.connected, wallet.publicKey]);

  // --- NEW: Grant Access Function ---
  const grantAccess = async (recordPubkey: web3.PublicKey) => {
    const doctorAddress = doctorInputs[recordPubkey.toString()];
    
    if (!doctorAddress) {
      alert("Please enter a doctor's wallet address.");
      return;
    }

    try {
      let doctorPubKey: web3.PublicKey;
      try {
        // Verify it's a valid Solana address format
        doctorPubKey = new web3.PublicKey(doctorAddress);
      } catch (e) {
        alert("Invalid Solana address format!");
        return;
      }

      const provider = new AnchorProvider(connection, wallet as any, { commitment: 'confirmed' });
      const program = new Program(idl as any, provider);

      // Call the grant_access function from your Rust contract
      await program.methods
        .grantAccess(doctorPubKey)
        .accounts({
          patientRecord: recordPubkey,
          patient: wallet.publicKey as any,
        })
        .rpc();

      alert("Access granted successfully!");
      setDoctorInputs({ ...doctorInputs, [recordPubkey.toString()]: "" }); // Clear input
      fetchRecords(); // Refresh the UI to show the new doctor address

    } catch (error: any) {
      console.error("Failed to grant access:", error);
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto bg-gray-900 rounded-xl shadow-md border border-gray-800 mt-10">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">My Health Records</h2>
        <button 
          onClick={fetchRecords}
          className="bg-gray-700 hover:bg-gray-600 text-white text-sm py-2 px-4 rounded transition-all"
        >
          Refresh List
        </button>
      </div>

      {!wallet.connected ? (
        <p className="text-gray-400 text-center py-4">Connect wallet to view records.</p>
      ) : isLoading ? (
        <p className="text-gray-400 text-center py-4">Scanning blockchain...</p>
      ) : records.length === 0 ? (
        <p className="text-gray-400 text-center py-4">No records found for this address.</p>
      ) : (
        <div className="space-y-4">
          {records.map((record: any, index: number) => {
            const isDefaultDoctor = record.account.doctor.toString() === "11111111111111111111111111111111";
            
            return (
              <div key={index} className="p-4 bg-gray-800 rounded-lg border border-gray-700 flex flex-col gap-4">
                
                {/* Top Row: Info and View Button */}
                <div className="flex justify-between items-start">
                  <div className="overflow-hidden pr-4">
                    <p className="text-xs text-gray-400 mb-1">Record ID</p>
                    <p className="text-sm font-mono text-purple-400 truncate">{record.publicKey.toString()}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Doctor Access: <span className={isDefaultDoctor ? "text-gray-500" : "text-green-400 font-mono"}>
                        {isDefaultDoctor ? "None" : record.account.doctor.toString().substring(0, 12) + "..."}
                      </span>
                    </p>
                  </div>
                  <a 
                    href={`${GATEWAY_URL}/ipfs/${record.account.ipfsCid}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-2 px-4 rounded whitespace-nowrap"
                  >
                    View File
                  </a>
                </div>

                {/* Bottom Row: Grant Access Form */}
                <div className="flex gap-2 pt-3 border-t border-gray-700">
                  <input
                    type="text"
                    placeholder="Enter Doctor's Wallet Address..."
                    value={doctorInputs[record.publicKey.toString()] || ""}
                    onChange={(e) => setDoctorInputs({
                      ...doctorInputs,
                      [record.publicKey.toString()]: e.target.value
                    })}
                    className="flex-1 bg-gray-900 border border-gray-600 rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-purple-500 font-mono"
                  />
                  <button
                    onClick={() => grantAccess(record.publicKey)}
                    className="bg-purple-600 hover:bg-purple-700 text-white text-sm px-4 py-1.5 rounded transition-all whitespace-nowrap"
                  >
                    Grant Access
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}