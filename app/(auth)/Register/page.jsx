"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { UserRegister, VerifyCustomer, SendOtp, VerifyOtp } from "../auth";
import { Eye, EyeOff, ShieldCheck, Mail, Timer } from "lucide-react";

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
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Register() {
  const router = useRouter();
  const [backendError, setBackendError] = useState("");
  const [verificationError, setVerificationError] = useState("");
  const [isVerified, setIsVerified] = useState(false);
  const [cnic, setCnic] = useState("");
  const [customerData, setCustomerData] = useState(null);
  const [showEmailModal, setShowEmailModal] = useState(false);

  // Password Visibility States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // OTP States
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [timer, setTimer] = useState(60);
  const [otpError, setOtpError] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [registrationValues, setRegistrationValues] = useState(null);

  // Zod schema for form validation
  const formSchema = z
    .object({
      full_name: z.string().min(1, "Please input your Name"),
      email: z
        .string()
        .min(1, "Email is required")
        .email("Please enter a correct Email"),
      password: z.string().min(1, "Password is required"),
      confirm_password: z.string().min(1, "Confirm Password is required"),
    })
    .refine((data) => data.password === data.confirm_password, {
      message: "Passwords do not match.",
      path: ["confirm_password"],
    });

  // React Hook Form
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: "",
      email: "",
      password: "",
      confirm_password: "",
    },
  });

  const formatCNIC = (val) => {
    if (!val) return "";
    // Step 1: Force only digits
    const clean = val.replace(/\D/g, "");
    // Step 2: Max 13 digits
    const digits = clean.slice(0, 13);

    // Step 3: Apply hyphens based on digit count
    if (digits.length <= 5) return digits;
    if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12, 13)}`;
  };

  const handleVerifyCnic = async () => {
    setVerificationError("");
    setShowEmailModal(false);
    if (!cnic) {
      setVerificationError("Please enter a CNIC number");
      return;
    }

    try {
      const resp = await VerifyCustomer(cnic);
      console.log("Verification Data:", resp);

      let customer = resp.message;
      if (customer && customer.message && customer.message.data) {
        customer = customer.message.data;
      } else if (customer && customer.data) {
        customer = customer.data;
      }

      if (customer && !resp.error) {
        setCustomerData(customer);
        setIsVerified(true);

        const name = customer.customer_name || customer.customer_id || customer.full_name || "";
        form.setValue("full_name", name);

        const email = customer.email_id || customer.email || customer.contact_email || "";
        form.setValue("email", email);

        // Store extra fields for later registration
        const fatherName = customer.father_name || "";
        const mobile = customer.mobile_no || "";
        // Clean up address from HTML tags and newlines
        const rawAddress = customer.primary_address || "";
        const cleanAddress = rawAddress.replace(/<br>/g, ' ').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();

        // We'll add these to the customer data state or a temp state to send on submit
        setCustomerData(prev => ({
          ...prev,
          father_name: fatherName,
          mobile: mobile,
          address: cleanAddress
        }));

        // Check if email is missing
        if (!email) {
          setShowEmailModal(true);
        }

      } else {
        setVerificationError(resp.error || "Customer not found or invalid CNIC.");
      }
    } catch (error) {
      console.error(error)
      setVerificationError("Error verifying CNIC. Please try again.");
    }
  };

  const getMaskedEmail = (email) => {
    if (!email) return "";
    const [name, domain] = email.split("@");
    if (name.length <= 3) return `***@${domain}`;
    const maskedName = name.substring(0, 3) + "***";
    return `${maskedName}@${domain}`;
  };

  const hasNoEmail = customerData && !(customerData.email_id || customerData.email || customerData.contact_email);
  const onSubmit = async (values) => {
    if (hasNoEmail) {
      setShowEmailModal(true);
      return;
    }
    const { full_name, email, password } = values;
    // CRITICAL: Ensure cnic and extra fields from state are included
    const valuesWithCnic = {
      ...values,
      cnic,
      father_name: customerData?.father_name || "",
      address: customerData?.address || "",
      mobile: customerData?.mobile || ""
    };

    setIsSendingOtp(true);
    const res = await SendOtp(email, cnic);
    setIsSendingOtp(false);

    if (res.error) {
      setBackendError(res.error);
    } else {
      setRegistrationValues(valuesWithCnic);
      setIsOtpModalOpen(true);
      setTimer(60);
      setOtpError("");
      setOtpValue("");

      // Start Timer
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpError("");
    if (!otpValue) {
      setOtpError("Please enter OTP");
      return;
    }

    const { email, full_name, password, cnic, father_name, address, mobile } = registrationValues;
    const res = await VerifyOtp(email, otpValue);

    if (res.error) {
      setOtpError(res.error);
    } else {
      // Register after successful OTP verification
      const regRes = await UserRegister(full_name, email, password, cnic, father_name, address, mobile);
      if (regRes.error) {
        setOtpError(regRes.error);
      } else {
        setIsOtpModalOpen(false);
        router.push("/Login");
      }
    }
  };

  return (
    <div className="w-full max-w-md mx-auto relative pb-10">
      {/* Missing Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-[#1A1A1A] border border-[#262626] p-6 rounded-3xl max-w-sm w-full text-center shadow-2xl animate-in scale-in fade-in duration-300">
            <div className="w-14 h-14 bg-orange-500/10 flex items-center justify-center rounded-2xl mx-auto mb-4">
              <Mail className="text-orange-500" size={24} />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Email Missing</h2>
            <p className="text-gray-400 mb-6 leading-relaxed text-xs">
              Your email address is required to complete registration.
              <br /><br />
              Please visit the **Main Branch** to update your profile. Thank you!
            </p>
            <Button
              onClick={() => setShowEmailModal(false)}
              className="w-full bg-[#703BF7] hover:bg-[#5b2fd1] text-white py-4 rounded-xl font-bold transition-all shadow-lg"
            >
              UNDERSTOOD
            </Button>
          </div>
        </div>
      )}

      {/* OTP Verification Modal */}
      {isOtpModalOpen && (
        <div className="fixed inset-0 z-[101] flex items-center justify-center bg-black/90 backdrop-blur-lg p-4">
          <div className="bg-[#1A1A1A] border border-[#262626] p-8 rounded-3xl max-w-sm w-full text-center shadow-2xl animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-[#703BF7]/10 flex items-center justify-center rounded-full mx-auto mb-6 border border-[#703BF7]/20">
              <ShieldCheck className="text-[#703BF7]" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Verify Email</h2>
            <p className="text-gray-400 text-xs mb-6">
              OTP sent to your email:<br />
              <span className="text-white mt- font-semibold">{registrationValues?.email}</span>
            </p>

            <div className="relative flex flex-col items-center justify-center mb-6">
              <Input
                placeholder="Enter OTP"
                value={otpValue}
                onChange={(e) => setOtpValue(e.target.value)}
                maxLength={6}
                // Added 'ps-[0.5em]' to fix the centering caused by tracking
                className="bg-[#0D0D0D] border-[#262626] w-[50%] text-center text-2xl tracking-[0.5em] ps-[0.5em] text-[#ffff] font-bold h-12 rounded-2xl focus:border-[#703BF7] transition-all"
              />

              {/* Error message ab hamesha input ke neeche aayega */}
              {otpError && (
                <p className="text-red-500 text-[10px] mt-2 font-medium w-[50%] text-left">
                  {otpError}
                </p>
              )}
            </div>
            <div className="flex items-center justify-center gap-2 mb-8 text-gray-500">
              <Timer size={14} className={timer > 0 ? "text-orange-500 animate-pulse" : "text-gray-600"} />
              <span className={`text-xs font-mono ${timer > 0 ? "text-white" : "text-gray-600"}`}>
                00:{timer < 10 ? `0${timer}` : timer}
              </span>
            </div>

            <Button
              onClick={handleVerifyOtp}
              disabled={timer === 0}
              className={`w-full h-14 rounded-2xl font-bold text-base transition-all ${timer === 0 ? 'bg-gray-800 text-gray-500' : 'bg-[#703BF7] hover:bg-[#5b2fd1] text-white shadow-lg shadow-[#703BF7]/20'}`}
            >
              VERIFY & REGISTER
            </Button>

            {timer === 0 && (
              <button
                onClick={() => {
                  setTimer(60);
                  onSubmit(registrationValues);
                }}
                className="mt-6 text-[#703BF7] text-xs font-bold hover:underline"
              >
                Resend OTP
              </button>
            )}

            <button
              onClick={() => setIsOtpModalOpen(false)}
              className="mt-4 block w-full text-gray-600 text-[10px] uppercase font-bold tracking-widest hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-white tracking-tight uppercase">Register</h1>
        <p className="text-gray-500 text-xs mt-1">Start your journey with Talha Builders</p>
      </div>

      {!isVerified ? (
        <div className="space-y-5">
          <div className="space-y-2">
            <label className="text-gray-300 text-xs font-medium ml-1">CNIC Number</label>
            <Input
              placeholder="e.g. 44205-1059024-3"
              value={cnic}
              onChange={(e) => setCnic(formatCNIC(e.target.value))}
              onKeyDown={(e) => {
                // Allow: Backspace, delete, tab, escape, enter, control keys
                if ([46, 8, 9, 27, 13, 110, 190].indexOf(e.keyCode) !== -1 ||
                  (e.keyCode === 65 && (e.ctrlKey === true || e.metaKey === true)) ||
                  (e.keyCode === 67 && (e.ctrlKey === true || e.metaKey === true)) ||
                  (e.keyCode === 86 && (e.ctrlKey === true || e.metaKey === true)) ||
                  (e.keyCode === 88 && (e.ctrlKey === true || e.metaKey === true)) ||
                  (e.keyCode >= 35 && e.keyCode <= 40)) {
                  return;
                }
                // Block if it's not a number (0-9)
                if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
                  e.preventDefault();
                }
              }}
              maxLength={15}
              inputMode="numeric"
              className="bg-[#1A1A1A] border border-[#262626] focus:border-[#703BF7] text-white h-12 rounded-xl px-4 text-sm transition-all"
            />
            {verificationError && (
              <p className="text-red-500 text-[10px] font-medium bg-red-500/10 p-2 rounded-lg border border-red-500/20">
                {verificationError}
              </p>
            )}
          </div>

          <Button
            onClick={handleVerifyCnic}
            className="w-full bg-[#703BF7] hover:bg-[#5b2fd1] text-white h-12 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 text-sm"
          >
            VERIFY ACCOUNT
          </Button>
        </div>
      ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 text-sm">

            {/* Customer Summary Card */}
            <div className="bg-[#1A1A1A] border border-[#262626] rounded-2xl overflow-hidden shadow-sm">
              <div className="bg-[#262626] px-4 py-2 border-b border-[#333]">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Customer Details</span>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Full Name</span>
                  <span className="text-white font-medium text-right truncate ml-2 max-w-[150px]">{customerData?.customer_name || customerData?.customer_id || "N/A"}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">CNIC Number</span>
                  <span className="text-white font-medium tracking-tight font-mono">{cnic}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500">Email Address</span>
                  <span className={`font-medium truncate ml-2 max-w-[150px] ${hasNoEmail ? 'text-orange-500' : 'text-white'}`}>
                    {form.getValues("email") ? getMaskedEmail(form.getValues("email")) : "Not Available"}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-300 text-xs ml-1">Setup Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="Min. 8 characters"
                          {...field}
                          disabled={hasNoEmail}
                          className="bg-[#1A1A1A] border border-[#262626] focus:border-[#703BF7] text-white h-12 rounded-xl px-4 pr-12 text-sm transition-all w-full"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-red-500 text-[10px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirm_password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-300 text-xs ml-1">Confirm Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Repeat password"
                          {...field}
                          disabled={hasNoEmail}
                          className="bg-[#1A1A1A] border border-[#262626] focus:border-[#703BF7] text-white h-12 rounded-xl px-4 pr-12 text-sm transition-all w-full"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                        >
                          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-red-500 text-[10px]" />
                  </FormItem>
                )}
              />
            </div>

            {backendError && (
              <p className="text-red-500 text-[10px] bg-red-500/10 p-3 rounded-xl border border-red-500/20">{backendError}</p>
            )}

            <Button
              type="submit"
              disabled={hasNoEmail || isSendingOtp}
              className={`w-full h-12 rounded-xl font-bold transition-all shadow-lg text-sm ${hasNoEmail ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-white/5' : 'bg-[#703BF7] hover:bg-[#5b2fd1] text-white shadow-[#703BF7]/30'}`}
            >
              {isSendingOtp ? "SENDING OTP..." : hasNoEmail ? "EMAIL REQUIRED" : "REGISTER ACCOUNT"}
            </Button>
          </form>
        </Form>
      )}

      <div className="mt-6 text-center border-t border-[#262626] pt-6 pb-2">
        <p className="text-gray-500 text-xs">
          Already have an account?
          <Link href="/Login" className="text-[#703BF7] font-bold ml-2 hover:underline underline-offset-4 transition-all">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}
