"use client";
import React, { useState } from 'react';
import { ChangePassword } from '@/app/(auth)/auth';
import { toast } from 'sonner';
import { Lock, ShieldCheck, KeyRound, Eye, EyeOff, CheckCircle2, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function SettingsPage() {
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);

    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const handleUpdate = async (e) => {
        e.preventDefault();

        if (!oldPassword || !newPassword || !confirmPassword) {
            toast.error("Please fill all fields");
            return;
        }

        if (newPassword.length < 8) {
            toast.error("New password must be at least 8 characters");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("New passwords do not match");
            return;
        }

        setIsProcessing(true);
        const res = await ChangePassword(oldPassword, newPassword);
        setIsProcessing(false);

        if (res.error) {
            toast.error(res.error);
        } else {
            toast.success("Password updated successfully!");
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
        }
    };

    return (
        <div className="min-h-screen bg-[#141414] text-white p-6 ">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-8 border-b border-gray-800 pb-6">
                    <div className="bg-[#703bf7]/10 p-3 rounded-2xl border border-[#703bf7]/20 text-[#703bf7]">
                        <Lock size={32} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Account Settings</h1>
                        <p className="text-gray-400 text-[14px]">Manage your security preferences and account details</p>
                    </div>
                </div>

                <div className="grid md:grid-cols-7 gap-12">
                    {/* Left Sidebar */}
                    <div className="space-y-2 md:col-span-2">
                        <button className="w-full flex items-center gap-3 px-4 py-3 bg-[#703bf7] text-white rounded-xl font-medium transition-all">
                            <ShieldCheck size={18} />
                            Security
                        </button>
                        <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-[#1A1A1A] hover:text-white rounded-xl font-medium transition-all cursor-not-allowed opacity-50">
                            <User size={18} />
                            General (Coming Soon)
                        </button>
                    </div>

                    {/* Main Content */}
                    <div className="md:col-span-4 space-y-8">
                        <div className="bg-[#1A1A1A] border border-[#262626] rounded-3xl p-8 shadow-xl">
                            <div className="flex items-center justify-center gap-3 mb-6">
                                <KeyRound className="text-[#703bf7]" size={20} />
                                <h2 className="text-xl  font-bold text-white">Change Password</h2>
                            </div>

                            <form onSubmit={handleUpdate} className="space-y-5 mx-auto w-[80%]">
                                <div className="space-y-2">
                                    <label className="text-gray-400 text-xs font-medium ml-1">Current Password</label>
                                    <div className="relative  flex items-center justify-center border-amber-100">
                                        <Input
                                            type={showOld ? "text" : "password"}
                                            placeholder="Enter current password"
                                            value={oldPassword}
                                            onChange={(e) => setOldPassword(e.target.value)}
                                            className="bg-[#262626] border-[#333] focus:border-[#703bf7] text-white h-12 rounded-xl pr-12"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowOld(!showOld)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                                        >
                                            {showOld ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-gray-400 text-xs font-medium ml-1">New Password</label>
                                        <div className="relative">
                                            <Input
                                                type={showNew ? "text" : "password"}
                                                placeholder="Min. 8 characters"
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                className="bg-[#262626] border-[#333] focus:border-[#703bf7] text-white h-12 rounded-xl pr-12"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowNew(!showNew)}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                                            >
                                                {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>

                                  
                                </div>
                                  <div className="space-y-2">
                                        <label className="text-gray-400 text-xs font-medium ml-1">Confirm New Password</label>
                                        <div className="relative">
                                            <Input
                                                type={showConfirm ? "text" : "password"}
                                                placeholder="Repeat new password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                className="bg-[#262626] border-[#333] focus:border-[#703bf7] text-white h-12 rounded-xl pr-12"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirm(!showConfirm)}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                                            >
                                                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>

                                <Button
                                    type="submit"
                                    disabled={isProcessing}
                                    className="w-full bg-[#703bf7] hover:bg-[#5b2fd1] text-white h-12 rounded-xl font-bold transition-all shadow-lg shadow-[#703bf7]/10"
                                >
                                    {isProcessing ? "UPDATING PASSWORD..." : "UPDATE PASSWORD"}
                                </Button>
                            </form>
                        </div>

                        <div className="bg-[#1A1A1A]/50 border border-yellow-500/20 rounded-3xl p-6 flex items-start gap-4">
                            <div className="bg-yellow-500/10 p-2 rounded-lg text-yellow-500 mt-1">
                                <CheckCircle2 size={18} />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-white mb-1">Security Tip</h3>
                                <p className="text-gray-400 text-xs leading-relaxed">
                                    Use a strong password with a mix of letters, numbers, and symbols.
                                    Do not share your password with anyone.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
