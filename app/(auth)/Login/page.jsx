"use client";
import React, { useState } from "react";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import Link from "next/link";
import { UserLogin, VerifyCustomer, ForgotPasswordSendOtp, ResetPassword, VerifyOtp } from "../auth";
import { useRouter } from "next/navigation";
import { ShieldCheck, Mail, Timer, KeyRound, CheckCircle2, Eye, EyeOff } from "lucide-react";

// ✅ Schema for form validation
const formSchema = z.object({
  cnic: z.string().min(1, "CNIC is required"),
  password: z.string().min(1, "Password is required"),
});

export default function Login() {
  const [isVisible, setIsVisible] = useState(false);
  const formatCNIC = (val) => {
    if (!val) return "";
    const clean = val.replace(/\D/g, "");
    const digits = clean.slice(0, 13);
    if (digits.length <= 5) return digits;
    if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12, 13)}`;
  };

  const router = useRouter();

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cnic: "",
      password: "",
    },
  });

  // Forgot Password States
  const [isForgotCnicModalOpen, setIsForgotCnicModalOpen] = useState(false);
  const [isResetOtpModalOpen, setIsResetOtpModalOpen] = useState(false);
  const [isNewPasswordModalOpen, setIsNewPasswordModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  const [forgotCnic, setForgotCnic] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtpValue, setResetOtpValue] = useState("");
  const [resetTimer, setResetTimer] = useState(60);
  const [resetOtpError, setResetOtpError] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  const handleForgotCnicSubmit = async () => {
    if (!forgotCnic) {
      toast.error("Please enter your CNIC");
      return;
    }
    setIsProcessing(true);
    const res = await ForgotPasswordSendOtp(forgotCnic);
    setIsProcessing(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      setResetEmail(res.email);
      setIsForgotCnicModalOpen(false);
      setIsResetOtpModalOpen(true);
      startResetTimer();
    }
  };

  const startResetTimer = () => {
    setResetTimer(60);
    const interval = setInterval(() => {
      setResetTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleResetOtpVerify = async () => {
    setResetOtpError("");
    if (!resetOtpValue) {
      setResetOtpError("Please enter OTP");
      return;
    }

    const res = await VerifyOtp(resetEmail, resetOtpValue);
    if (res.error) {
      setResetOtpError(res.error);
    } else {
      setIsResetOtpModalOpen(false);
      setIsNewPasswordModalOpen(true);
    }
  };

  const handlePasswordResetSubmit = async () => {
    setPasswordError("");
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    setIsProcessing(true);
    const res = await ResetPassword(resetEmail, newPassword);
    setIsProcessing(false);

    if (res.error) {
      setPasswordError(res.error);
    } else {
      setIsNewPasswordModalOpen(false);
      setIsSuccessModalOpen(true);
    }
  };

  const onSubmit = async (values) => {
    try {
      const { cnic, password } = values;

      // Direct Login with CNIC + Password (Strictly bound)
      const userLog = await UserLogin(cnic, password);

      if (userLog.error) {
        toast.error(userLog.error);
        return;
      }

      toast.success("Login Successful");

      console.log(userLog.data.email);
      if (userLog.data.email == "admin@gmail.com") {
        router.push("/admin/dashboard");
      } else {
        // Clear any old localStorage data first
        localStorage.removeItem("userName");
        localStorage.removeItem("userImage");
        localStorage.removeItem("returnUrl");

        // Store user name and image in sessionStorage (clears when tab closes)
        sessionStorage.setItem("userName", userLog.data.full_name || "User");
        if (userLog.data.profileImage) {
          sessionStorage.setItem("userImage", userLog.data.profileImage);
        }

        // Check for redirect URL
        const returnUrl = sessionStorage.getItem("returnUrl");
        if (returnUrl) {
          sessionStorage.removeItem("returnUrl"); // Clear it
          router.push(returnUrl);
        } else {
          router.push("/userDashboard"); // Redirect to dashboard after login
        }
      }

    } catch (error) {
      console.log(error);
      const errorMessage = error.response?.data?.message || "Invalid CNIC or Password";
      toast.error(errorMessage);
    }
  };

  return (
    <div className="w-[75%]">
      <h1 className="text-[1.75rem] text-[#fff] text-primary text-left font-bold">
        WELCOME
      </h1>
      <h3 className=" text-[#fff] text-[0.75rem]">
        Lets Get Started
      </h3>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 my-6">
          {/* CNIC Field */}
          <FormField
            control={form.control}
            name="cnic"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={"text-[#fff]"}>CNIC Number</FormLabel>
                <FormControl className="bg-[#262626] focus-visible:outline-none border-0 text-[#fff]">
                  <Input
                    placeholder="44205-1059024-3"
                    className={"focus-visible:outline-none"}
                    {...field}
                    onChange={(e) => field.onChange(formatCNIC(e.target.value))}
                    onKeyDown={(e) => {
                      if ([46, 8, 9, 27, 13, 110, 190].indexOf(e.keyCode) !== -1 ||
                        (e.keyCode === 65 && (e.ctrlKey === true || e.metaKey === true)) ||
                        (e.keyCode === 67 && (e.ctrlKey === true || e.metaKey === true)) ||
                        (e.keyCode === 86 && (e.ctrlKey === true || e.metaKey === true)) ||
                        (e.keyCode === 88 && (e.ctrlKey === true || e.metaKey === true)) ||
                        (e.keyCode >= 35 && e.keyCode <= 40)) {
                        return;
                      }
                      if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
                        e.preventDefault();
                      }
                    }}
                    maxLength={15}
                    inputMode="numeric"
                  />
                </FormControl>
                <FormMessage className={"text-red-600"} />
              </FormItem>
            )}
          />

          {/* Password Field */}
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={"text-[#fff]"}>Password</FormLabel>
                <FormControl className="bg-[#262626] focus-visible:outline-none border-0 text-[#fff]">
                  <Input
                    type={isVisible ? "text" : "password"}
                    placeholder="Enter your password"
                    className={"focus-visible:outline-none"}
                    {...field}
                    postfix={
                      <button
                        type="button"
                        className="cursor-pointer"
                        onClick={() => setIsVisible(!isVisible)}
                      >
                        {!isVisible ? <FaEye /> : <FaEyeSlash />}
                      </button>
                    }
                  />
                </FormControl>
                <FormMessage className={"text-red-600"} />
              </FormItem>
            )}
          />

          {/* Forgot Password Link */}
          <div className="flex justify-end -mt-4">
            <button
              type="button"
              onClick={() => setIsForgotCnicModalOpen(true)}
              className="text-[#703BF7] text-xs font-semibold hover:underline"
            >
              Forgot Password?
            </button>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full cursor-pointer bg-[#703BF7] text-[#fff]"
          >
            Login
          </Button>
        </form>
      </Form>

      {/* --- FORGOT PASSWORD MODALS --- */}

      {/* 1. CNIC Modal */}
      {isForgotCnicModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-[#1A1A1A] border border-[#262626] p-8 rounded-3xl max-w-sm w-full text-center shadow-2xl animate-in scale-in fade-in duration-300">
            <div className="w-16 h-16 bg-[#703BF7]/10 flex items-center justify-center rounded-2xl mx-auto mb-4 border border-[#703BF7]/20">
              <KeyRound className="text-[#703BF7]" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Forgot Password</h2>
            <p className="text-gray-400 text-xs mb-6 px-4">
              Enter your CNIC below. We'll find your account and send a verification code to your email.
            </p>
            <div className="text-left mb-6">
              <label className="text-gray-300 text-xs font-medium ml-1">CNIC Number</label>
              <Input
                placeholder="XXXXX-XXXXXXX-X"
                value={forgotCnic}
                onChange={(e) => setForgotCnic(formatCNIC(e.target.value))}
                maxLength={15}
                inputMode="numeric"
                className="bg-[#262626] border-[#333] focus:border-[#703BF7] text-white mt-1 h-12 rounded-xl text-center text-lg"
              />
            </div>
            <Button
              onClick={handleForgotCnicSubmit}
              disabled={isProcessing}
              className="w-full bg-[#703BF7] hover:bg-[#5b2fd1] text-white py-4 rounded-xl font-bold transition-all h-12"
            >
              {isProcessing ? "FINDING..." : "SEARCH ACCOUNT"}
            </Button>
            <button
              onClick={() => setIsForgotCnicModalOpen(false)}
              className="mt-4 text-gray-500 text-xs hover:text-white transition-colors uppercase font-bold tracking-widest"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* 2. OTP Modal */}
      {isResetOtpModalOpen && (
        <div className="fixed inset-0 z-[101] flex items-center justify-center bg-black/90 backdrop-blur-lg p-4">
          <div className="bg-[#1A1A1A] border border-[#262626] p-8 rounded-3xl max-w-sm w-full text-center shadow-2xl animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-[#703BF7]/10 flex items-center justify-center rounded-full mx-auto mb-6 border border-[#703BF7]/20">
              <ShieldCheck className="text-[#703BF7]" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Verify Reset</h2>
            <p className="text-gray-400 text-xs mb-6">
              OTP sent to your email:<br />
              <span className="text-white mt-1 font-semibold">{resetEmail}</span>
            </p>

            <div className="relative flex flex-col items-center justify-center mb-6">
              <Input
                placeholder="OTP"
                value={resetOtpValue}
                onChange={(e) => setResetOtpValue(e.target.value)}
                maxLength={6}
                className="bg-[#0D0D0D] border-[#262626] w-[60%] text-center text-2xl tracking-[0.5em] ps-[0.5em] text-white font-bold h-12 rounded-2xl focus:border-[#703BF7] transition-all"
              />
              {resetOtpError && (
                <p className="text-red-500 text-[10px] mt-2 font-medium">{resetOtpError}</p>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 mb-8 text-gray-500">
              <Timer size={14} className={resetTimer > 0 ? "text-orange-500 animate-pulse" : "text-gray-600"} />
              <span className={`text-xs font-mono ${resetTimer > 0 ? "text-white" : "text-gray-600"}`}>
                00:{resetTimer < 10 ? `0${resetTimer}` : resetTimer}
              </span>
            </div>

            <Button
              onClick={handleResetOtpVerify}
              disabled={resetTimer === 0 || isProcessing}
              className={`w-full h-14 rounded-2xl font-bold text-base transition-all ${resetTimer === 0 ? 'bg-gray-800 text-gray-500' : 'bg-[#703BF7] hover:bg-[#5b2fd1] text-white'}`}
            >
              VERIFY CODE
            </Button>

            {resetTimer === 0 && (
              <button
                onClick={handleForgotCnicSubmit}
                className="mt-6 text-[#703BF7] text-xs font-bold hover:underline"
              >
                Resend OTP
              </button>
            )}

            <button
              onClick={() => setIsResetOtpModalOpen(false)}
              className="mt-4 block w-full text-gray-600 text-[10px] uppercase font-bold tracking-widest hover:text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* 3. New Password Modal */}
      {isNewPasswordModalOpen && (
        <div className="fixed inset-0 z-[102] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4">
          <div className="bg-[#1A1A1A] border border-[#262626] p-8 rounded-3xl max-w-sm w-full text-center shadow-2xl animate-in slide-in-from-bottom duration-500">
            <div className="w-16 h-16 bg-blue-500/10 flex items-center justify-center rounded-2xl mx-auto mb-4 border border-blue-500/20">
              <KeyRound className="text-blue-500" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">New Password</h2>
            <p className="text-gray-400 text-xs mb-8">
              OTP Verified! Set your new secure password below to regain access.
            </p>

            <div className="space-y-4 text-left mb-8">
              <div className="space-y-2">
                <label className="text-gray-300 text-xs font-medium ml-1">New Password</label>
                <div className="relative">
                  <Input
                    type={showNewPassword ? "text" : "password"}
                    placeholder="Min. 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="bg-[#262626] border-[#333] focus:border-[#703BF7] text-white h-12 rounded-xl pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-gray-300 text-xs font-medium ml-1">Confirm New Password</label>
                <div className="relative">
                  <Input
                    type={showConfirmNewPassword ? "text" : "password"}
                    placeholder="Repeat password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="bg-[#262626] border-[#333] focus:border-[#703BF7] text-white h-12 rounded-xl pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                  >
                    {showConfirmNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {passwordError && (
                <p className="text-red-500 text-[10px] font-medium bg-red-500/10 p-2 rounded-lg border border-red-500/20">
                  {passwordError}
                </p>
              )}
            </div>

            <Button
              onClick={handlePasswordResetSubmit}
              disabled={isProcessing}
              className="w-full bg-[#703BF7] hover:bg-[#5b2fd1] text-white h-14 rounded-2xl font-bold transition-all"
            >
              {isProcessing ? "UPDATING..." : "RESET PASSWORD"}
            </Button>
          </div>
        </div>
      )}

      {/* 4. Success Modal */}
      {isSuccessModalOpen && (
        <div className="fixed inset-0 z-[103] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4">
          <div className="bg-[#1A1A1A] border border-[#262626] p-8 rounded-3xl max-w-sm w-full text-center shadow-2xl animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-green-500/10 flex items-center justify-center rounded-full mx-auto mb-6 border border-green-500/20">
              <CheckCircle2 className="text-green-500" size={36} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Updated!</h2>
            <p className="text-gray-400 text-xs mb-8">
              Your password has been changed successfully. You can now login with your new credentials.
            </p>
            <Button
              onClick={() => {
                setIsSuccessModalOpen(false);
                setNewPassword("");
                setConfirmNewPassword("");
              }}
              className="w-full bg-green-600 hover:bg-green-700 text-white h-14 rounded-2xl font-bold transition-all"
            >
              GOT IT
            </Button>
          </div>
        </div>
      )}

      <p className="text-center text-normal text-[#fff] text-[0.875rem]">
        {`Don't have an account?`}
        <Link href={"/Register"} className="text-[#703BF7] font-semibold ml-1">
          Register Now
        </Link>
      </p>
    </div>
  );
}
