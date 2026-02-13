"use client";
import React, { useState, useEffect, Suspense } from 'react';
import axios from 'axios';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import {
  LayoutDashboard,
  Briefcase,
  Settings as SettingsIcon,
  Bell,
  TrendingUp,
  Users,
  Clock,
  Mail,
  Fingerprint,
  Calendar,
  ShieldCheck,
  Camera,
  X,
  Loader2,
  Phone,
  Home,
  UserCheck,
  ChevronDown,
  ChevronRight,
  Download
} from 'lucide-react';
import { toast } from 'sonner';
import { generatePDF } from '../../utils/pdfGenerator';

const inquiryData = [
  { name: 'Jan', value: 40 },
  { name: 'Feb', value: 30 },
  { name: 'Mar', value: 60 },
  { name: 'Apr', value: 45 },
  { name: 'May', value: 70 },
  { name: 'Jun', value: 55 },
];

const statusData = [
  { name: 'Completed', value: 400, color: '#10b981' },
  { name: 'In Progress', value: 300, color: '#3b82f6' },
  { name: 'Pending', value: 100, color: '#f59e0b' },
];

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialTab = searchParams.get('tab') || 'dashboard';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [profileData, setProfileData] = useState(null);
  const [installmentData, setInstallmentData] = useState(null);
  const [bookingSummary, setBookingSummary] = useState(null);
  const [userBookings, setUserBookings] = useState([]);
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingInstallments, setLoadingInstallments] = useState(false);
  const [loadingBooking, setLoadingBooking] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [editForm, setEditForm] = useState({
    full_name: '',
    email: '',
    cnic: '',
    father_name: '',
    address: '',
    mobile: ''
  });

  const userName = typeof window !== 'undefined' ? sessionStorage.getItem("userName") : "User";

  // Protect Route: Redirect to login if no session
  useEffect(() => {
    const sessionUser = sessionStorage.getItem("userName");
    if (!sessionUser) {
      router.push("/Login");
    }
  }, [router]);


  // Auto-logout after 2 minutes of inactivity
  useEffect(() => {
    let timeoutId;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        // Auto logout
        console.log('[Dashboard] Auto-logout triggered after 2 minutes of inactivity');
        sessionStorage.removeItem('userName');
        sessionStorage.removeItem('userImage');
        sessionStorage.removeItem('authToken');
        toast.info('You have been logged out due to inactivity');
        router.push('/Login');
      }, 2 * 60 * 1000); // 2 minutes in milliseconds
    };

    // Track user activity
    const activityEvents = ['mousedown', 'keypress', 'scroll', 'touchstart', 'click'];
    activityEvents.forEach(event => {
      document.addEventListener(event, resetTimer);
    });

    // Start the timer
    resetTimer();

    // Cleanup on unmount
    return () => {
      clearTimeout(timeoutId);
      activityEvents.forEach(event => {
        document.removeEventListener(event, resetTimer);
      });
    };
  }, [router]);

  useEffect(() => {
    fetchProfile();
    // fetchInstallments();
  }, []);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab) setActiveTab(tab);
  }, [searchParams]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/user/profile`, {
        withCredentials: true
      });
      const userData = response.data.user || response.data; // Handle { user: ... } or flat structure
      setProfileData(userData);
      console.log('Profile Data Loaded:', userData);

      setEditForm({
        full_name: userData.full_name || '',
        email: userData.email || '',
        cnic: userData.cnic || '',
        father_name: userData.father_name || '',
        address: userData.address || '',
        mobile: userData.mobile || ''
      });

      if (userData.profileImage) {
        sessionStorage.setItem("userImage", userData.profileImage); // Use sessionStorage consistent with other parts
        window.dispatchEvent(new Event('storage'));
      }

      if (userData.cnic) {
        console.log(`[Dashboard] Fetching booking summary for CNIC: ${userData.cnic}`);
        fetchBookingSummary(userData.cnic);
      } else {
        console.warn('[Dashboard] CNIC missing in profile data, cannot fetch bookings.');
        toast.error("CNIC missing from profile. Dashboard data unavailable.");
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Could not fetch profile data.");
    } finally {
      setLoading(false);
    }
  };

  const fetchBookingSummary = async (cnic) => {
    if (!cnic) return;
    setLoadingBooking(true);
    try {
      const response = await axios.get(`/api/booking-summary?cnic=${cnic}`);
      console.log('Booking Summary Response Raw:', response.data);
      if (response.data && response.data.message && response.data.message.message) {
        const apiData = response.data.message.message;
        if (apiData.data && apiData.data._summary) {
          console.log('Booking Summary Data:', apiData.data._summary);
          setBookingSummary(apiData.data._summary);

          // Extract individual bookings
          const bookings = Object.entries(apiData.data)
            .filter(([key]) => key !== '_summary')
            .map(([key, value]) => ({
              ...value,
              doc_number: value.doc_number || key, // Ensure doc_number is present (use key as fallback)
              doctype: value.doctype || value.doc_type || value.type || "Plot Booking" // Try to find doctype
            }));
          setUserBookings(bookings);
          console.log('User Bookings Processed:', bookings);
        }
      }
    } catch (error) {
      console.error("Error fetching booking summary:", error);
      // Silent error for dashboard summary
    } finally {
      setLoadingBooking(false);
    }
  };


  const fetchInstallments = async (doc_number, doc_type = "Plot Booking") => {
    if (!doc_number) {
      console.warn('[Dashboard] fetchInstallments called without doc_number');
      return;
    }

    const cleanDoc = String(doc_number).trim();
    const cleanType = String(doc_type).trim();

    console.log('═══════════════════════════════════════════════════');
    console.log('[Dashboard] FETCHING INSTALLMENTS');
    console.log(`[Dashboard] Raw doc_number: "${doc_number}"`);
    console.log(`[Dashboard] Cleaned doc_number: "${cleanDoc}"`);
    console.log(`[Dashboard] Doc Type: "${cleanType}"`);
    console.log('═══════════════════════════════════════════════════');

    setLoadingInstallments(true);
    try {
      const response = await axios.get(`/api/installments?doc_number=${encodeURIComponent(cleanDoc)}&doc_type=${encodeURIComponent(cleanType)}`);

      console.log('[Dashboard] API Response received:', response.data);

      if (response.data && response.data.message && response.data.message.message) {
        const apiData = response.data.message.message;
        if (apiData.data) {
          console.log('═══════════════════════════════════════════════════');
          console.log('[Dashboard] INSTALLMENT DATA EXTRACTED:');
          console.log(`  ✓ Paid Installments: ${apiData.data.paid_installments?.length || 0}`);
          console.log(`  ✓ Unpaid Installments: ${apiData.data.unpaid_installments?.length || 0}`);
          console.log(`  ✓ Summary:`, apiData.data.summary);
          console.log('═══════════════════════════════════════════════════');
          setInstallmentData(apiData.data);
        }
      } else {
        console.warn('[Dashboard] Unexpected API Response Structure:', response.data);
      }
    } catch (error) {
      console.log('═══════════════════════════════════════════════════');
      console.log('[Dashboard] INSTALLMENT FETCH ERROR');
      console.log("Full Axios Error Object:", error);
      const serverDetails = error.response?.data?.details || error.response?.data?.error || "";
      const errorMsg = error.response?.data?.message || error.message || "Could not fetch installment data.";

      console.log("Server Error Details:", serverDetails);
      console.log('═══════════════════════════════════════════════════');
      toast.error(`${errorMsg} ${serverDetails ? `(${serverDetails})` : ""}`);
    } finally {
      setLoadingInstallments(false);
    }
  };


  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const response = await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/user/profile`, editForm, {
        withCredentials: true
      });
      setProfileData(response.data.user);
      sessionStorage.setItem("userName", response.data.user.full_name);
      setIsEditModalOpen(false);
      toast.success("Profile updated successfully");
      window.dispatchEvent(new Event('storage'));
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setUpdating(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingPhoto(true);
    const formData = new FormData();
    formData.append('profileImage', file);
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/user/update-photo`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true
      });
      const newPhoto = response.data.profileImage;
      setProfileData(prev => ({ ...prev, profileImage: newPhoto }));
      localStorage.setItem("userImage", newPhoto);
      toast.success("Profile photo updated");
      window.dispatchEvent(new Event('storage'));
    } catch (error) {
      console.error("Error uploading photo:", error);
      toast.error("Failed to upload photo");
    } finally {
      setUploadingPhoto(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans">
      <aside className="w-56 bg-[#0F172A] text-white hidden lg:flex flex-col sticky top-0 h-screen">
        {/* <div className="p-6 text-lg font-bold border-b border-slate-800 flex items-center gap-2.5">
          <div className="w-7 h-7 bg-blue-500 rounded flex items-center justify-center text-white font-black text-xs">TB</div>
          Talha Builders
        </div> */}
        <nav className="flex-1 p-4 space-y-1.5">
          <button
            onClick={() => {
              setActiveTab('dashboard');
              setSelectedPlot(null);
              setInstallmentData(null);
            }}
            className={`w-full flex items-center gap-2.5 py-2.5 px-3.5 rounded-lg transition-all border text-xs font-semibold ${activeTab === 'dashboard' ? 'bg-blue-600/10 text-blue-400 border-blue-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white border-transparent'}`}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>

          <div>
            <button
              onClick={() => {
                setProjectsOpen(!projectsOpen);
                console.log('Projects Toggled. Open:', !projectsOpen, 'Bookings:', userBookings.length, userBookings);
              }}
              className="w-full flex items-center justify-between gap-2.5 py-2.5 px-3.5 rounded-lg text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all text-xs font-semibold border border-transparent"
            >
              <div className="flex items-center gap-2.5">
                <Briefcase size={18} /> Projects
              </div>
              {projectsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>

            {projectsOpen && userBookings.length > 0 && (
              <div className="ml-4 mt-1.5 space-y-1 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-800">
                {userBookings.map((booking, index) => (
                  <button
                    key={booking.doc_number || index}
                    onClick={() => {
                      console.log('═══════════════════════════════════════════════════');
                      console.log('[Dashboard] PLOT CLICKED');
                      console.log(`  ✓ Plot: ${booking.plot_no}`);
                      console.log(`  ✓ Project: ${booking.project}`);
                      console.log(`  ✓ Doc Number: ${booking.doc_number}`);
                      console.log(`  ✓ Doc Type: ${booking.doctype || "Plot Booking"}`);
                      console.log('  Full Booking Data:', booking);
                      console.log('═══════════════════════════════════════════════════');

                      setSelectedPlot(booking);
                      setInstallmentData(null); // Clear previous data
                      fetchInstallments(booking.doc_number, booking.doctype || "Plot Booking");
                      if (activeTab !== 'dashboard') setActiveTab('dashboard');
                      toast.success(`Selected: ${booking.plot_no}`);
                    }}
                    className="w-full text-left py-2 px-3 rounded-lg text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all text-[10px] font-medium border border-transparent hover:border-slate-700"
                  >
                    <div className="font-bold text-blue-400">{booking.plot_no}</div>
                    <div className="text-slate-500 mt-0.5">{booking.project}</div>
                    <div className="text-slate-600 text-[9px] mt-0.5">{booking.doc_number}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <a href="#" className="flex items-center gap-2.5 py-2.5 px-3.5 rounded-lg text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all mt-auto text-xs font-semibold">
            <SettingsIcon size={18} /> Settings
          </a>
        </nav>
      </aside>

      <main className="flex-1 lg:max-w-6xl mx-auto px-4 py-6 md:px-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#1E293B]">
              {activeTab === 'dashboard' ? `Welcome, ${profileData?.full_name || userName}!` : "Personal Details"}
            </h1>
            <p className="text-slate-500 mt-0.5 text-xs font-medium">
              {activeTab === 'dashboard' ? "Access your project analytics and overview here." : "Manage your identity and contact information."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {activeTab === 'dashboard' && selectedPlot && (
              <button
                onClick={() => {
                  if (selectedPlot && profileData) {
                    generatePDF(profileData, selectedPlot, installmentData || {});
                    toast.success("PDF Downloaded successfully");
                  } else {
                    toast.error("Data not ready for download");
                  }
                }}
                className="bg-white p-2.5 rounded-xl shadow-sm border border-slate-100 text-slate-500 hover:text-blue-600 hover:bg-slate-50 transition-all"
                title="Download Statement"
              >
                <Download size={20} />
              </button>
            )}

            <div className="flex items-center gap-4 bg-white p-1.5 rounded-xl shadow-sm border border-slate-100">
              <div className="relative">
                <button className="p-1.5 hover:bg-slate-50 rounded-lg transition text-slate-400">
                  <Bell size={18} />
                </button>
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full border-2 border-white"></span>
              </div>
              <div className="h-6 w-[1px] bg-slate-100"></div>
              <div
                onClick={() => setActiveTab('profile')}
                className="flex items-center gap-2.5 pr-1.5 cursor-pointer group"
              >
                {profileData?.profileImage ? (
                  <img src={profileData.profileImage} className="w-8 h-8 rounded-lg object-cover shadow-sm border border-white" alt="User" />
                ) : (
                  <div className="w-8 h-8 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xs uppercase">
                    {(profileData?.full_name || userName).charAt(0)}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                icon={<TrendingUp className="text-blue-500" />}
                value={
                  selectedPlot && installmentData?.summary
                    ? `RS ${(installmentData.summary.total_amount || installmentData.summary.total_sales_amount || installmentData.summary.sales_amount || 0).toLocaleString()}`
                    : (selectedPlot
                      ? `RS ${(selectedPlot.total_sales_amount || selectedPlot.sales_amount || selectedPlot.total_amount || 0).toLocaleString()}`
                      : (loadingBooking ? "..." : `RS ${(bookingSummary?.total_sales_amount || bookingSummary?.total_amount || 0).toLocaleString()}`))
                }
                note={selectedPlot ? "Total Cost" : "Portfolio Value"}
                color="bg-blue-50"
              />
              <StatCard
                icon={<Briefcase className="text-emerald-500" />}
                label="Paid Amount"
                value={
                  selectedPlot && installmentData?.summary
                    ? `RS ${(installmentData.summary.total_paid || installmentData.summary.paid_amount || installmentData.summary.total_paid_amount || 0).toLocaleString()}`
                    : (selectedPlot
                      ? `RS ${(selectedPlot.total_paid_amount || selectedPlot.paid_amount || selectedPlot.total_paid || 0).toLocaleString()}`
                      : (loadingBooking ? "..." : `RS ${(bookingSummary?.total_paid_amount || bookingSummary?.total_paid || 0).toLocaleString()}`))
                }
                note="Total Collections"
                color="bg-emerald-50"
              />
              <StatCard
                icon={<Users className="text-purple-500" />}
                label="Balance Amount"
                value={
                  selectedPlot && installmentData?.summary
                    ? `RS ${(installmentData.summary.total_receivable || installmentData.summary.total_balance || installmentData.summary.balance_amount || installmentData.summary.total_balance_amount || 0).toLocaleString()}`
                    : (selectedPlot
                      ? `RS ${(selectedPlot.total_balance_amount || selectedPlot.balance_amount || selectedPlot.total_receivable || selectedPlot.total_balance || 0).toLocaleString()}`
                      : (loadingBooking ? "..." : `RS ${(bookingSummary?.total_balance_amount || bookingSummary?.total_receivable || 0).toLocaleString()}`))
                }
                note="Outstanding"
                color="bg-purple-50"
              />
              <StatCard
                icon={<Clock className="text-orange-500" />}
                label="Due Amount"
                value={
                  selectedPlot && installmentData?.summary
                    ? `RS ${(installmentData.summary.total_due || installmentData.summary.due_amount || installmentData.summary.total_due_amount || installmentData.summary.overdue_amount || 0).toLocaleString()}`
                    : (selectedPlot
                      ? `RS ${(selectedPlot.total_due_amount || selectedPlot.due_amount || selectedPlot.total_due || selectedPlot.overdue_amount || 0).toLocaleString()}`
                      : (loadingBooking ? "..." : `RS ${(bookingSummary?.total_due_amount || bookingSummary?.total_due || 0).toLocaleString()}`))
                }
                note={selectedPlot ? "Current Due" : (bookingSummary?.total_due_amount ? "Immediate Payable" : "Coming Soon")}
                color="bg-orange-50"
              />
            </div>



            {selectedPlot ? (
              loadingInstallments ? (
                <div className="flex items-center justify-center py-20 bg-white rounded-2xl shadow-sm border border-slate-100">
                  <div className="text-center space-y-3">
                    <Loader2 className="animate-spin text-blue-500 mx-auto" size={40} />
                    <p className="text-slate-500 text-sm font-medium">Loading installment details...</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-8 mb-8">
                  {/* Paid Installments Table */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm  border-slate-100">
                    <h2 className="text-lg font-bold text-[#1E293B] mb-4 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      Paid Installments
                    </h2>
                    <div className="overflow-x-auto rounded-xl  border-slate-200">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#0F172A] text-center text-white text-xs uppercase tracking-wider">
                            <th className="py-4 px-6 font-semibold  ">Payment ID</th>
                            <th className="py-4 px-6 font-semibold   ">Book No.</th>
                            <th className="py-4 px-6  flex justify-center items-center font-semibold ">Date</th>
                            <th className="py-4 px-6 font-semibold  ">Mode</th>
                            <th className="py-4 px-6 font-semibold  ">Paid Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {installmentData?.paid_installments?.length > 0 ? (
                            installmentData.paid_installments.map((item, index) => (
                              <tr key={index} className="border-b text-center border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                <td className="py-3 px-6 text-sm font-medium text-slate-700">{item.payment_id || item.name || item.voucher_no || "-"}</td>
                                <td className="py-3 px-6 text-sm font-medium text-slate-700">{item.book_number || selectedPlot?.doc_number || "-"}</td>
                                <td className="py-3 px-6 text-sm text-slate-500 flex justify-center items-center">
                                  {(item.payment_date || item.posting_date || item.date) ? (item.payment_date || item.posting_date || item.date).split('-').reverse().join('-') : '-'}
                                </td>
                                <td className="py-3 px-6 text-sm text-slate-500">{item.mode_of_payment || "-"}</td>
                                <td className="py-3 px-6 text-sm font-semibold text-emerald-600">RS {(item.amount || item.paid_amount || item.total_paid || 0).toLocaleString()}</td>
                              </tr>
                            ))
                          ) : (selectedPlot?.paid_amount > 0 ? (
                            <tr className="border-b text-center border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors text-slate-500 bg-slate-50/30">
                              <td className="py-3 px-6 text-sm font-medium italic">Summary (Total)</td>
                              <td className="py-3 px-6 text-sm font-medium">{selectedPlot?.doc_number || "-"}</td>
                              <td className="py-3 px-6 text-sm">-</td>
                              <td className="py-3 px-6 text-sm">Aggregated</td>
                              <td className="py-3 px-6 text-sm font-semibold text-emerald-600">RS {selectedPlot.paid_amount?.toLocaleString()}</td>
                            </tr>
                          ) : (
                            <tr>
                              <td colSpan="5" className="py-8 text-center text-slate-400 italic text-sm">No paid installments found</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Unpaid Installments Table */}
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h2 className="text-lg font-bold text-[#1E293B] mb-4 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                      Unpaid Installments
                    </h2>
                    <div className="overflow-x-auto rounded-xl  border-slate-200">
                      <table className="w-full text-left border border-collapse">
                        <thead>
                          <tr className="bg-[#0F172A] text-center text-white text-xs uppercase tracking-wider">
                            <th className="py-4 px-6 font-semibold">Installment</th>
                            <th className="py-4 px-6 font-semibold">Due Date</th>
                            <th className="py-4 px-6 font-semibold">Amount Due</th>
                            <th className="py-4 px-6 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody >
                          {installmentData?.unpaid_installments?.length > 0 ? (
                            installmentData.unpaid_installments.map((item, index) => (
                              <tr key={index} className="border-b text-center border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                <td className="py-3  px-6 text-sm font-medium text-slate-700">{item.installment_name}</td>
                                <td className="py-3 px-6  text-sm text-slate-500">
                                  {item.installment_date ? item.installment_date.split('-').reverse().join('-') : '-'}
                                </td>
                                <td className={`py-3  px-6 text-sm font-semibold ${(item.status || "").toLowerCase() === "pending" ? "text-slate-700" : "text-orange-600"}`}>
                                  RS {(item.receivable_amount || item.due_amount || item.amount || item.balance_amount || 0).toLocaleString()}
                                </td>
                                <td className="py-3 px-6 ">
                                  <span className={`text-[10px] px-2 py-1 rounded-full font-bold border ${(item.status || "").toLowerCase() === "pending"
                                    ? "bg-yellow-50 text-yellow-600 border-yellow-100"
                                    : "bg-orange-50 text-orange-600 border-orange-100"
                                    }`}>
                                    {item.status || "Unpaid"}
                                  </span>
                                </td>
                              </tr>
                            ))
                          ) : (selectedPlot?.balance_amount > 0 ? (
                            <tr className="border-b text-center border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                              <td className="py-3 px-6 text-sm font-medium text-slate-700">Remaining Balance</td>
                              <td className="py-3 px-6 text-sm text-slate-500">-</td>
                              <td className="py-3 px-6 text-sm font-semibold text-orange-600">RS {(selectedPlot.balance_amount || selectedPlot.total_balance_amount || selectedPlot.total_balance || 0).toLocaleString()}</td>
                              <td className="py-3 px-6 ">
                                <span className="text-[10px] px-2 py-1 rounded-full font-bold border bg-orange-50 text-orange-600 border-orange-100">
                                  Pending
                                </span>
                              </td>
                            </tr>
                          ) : (
                            <tr>
                              <td colSpan="4" className="py-8 text-center text-slate-400 italic text-sm">No unpaid installments found</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-[#1E293B]">Financial Overview</h2>
                    <span className="text-[10px] text-slate-500 font-semibold bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                      Booking Summary
                    </span>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Total Sales', value: bookingSummary?.total_sales_amount || 0, fill: '#3b82f6' },
                        { name: 'Paid', value: bookingSummary?.total_paid_amount || 0, fill: '#10b981' },
                        { name: 'Balance', value: bookingSummary?.total_balance_amount || 0, fill: '#f59e0b' },
                        { name: 'Due', value: bookingSummary?.total_due_amount || 0, fill: '#ef4444' },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10 }} />
                        <Tooltip
                          contentStyle={{ borderRadius: '12px', border: 'none', fontSize: '12px', fontWeight: 600 }}
                          formatter={(value) => `RS ${value.toLocaleString()}`}
                        />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
                  <h2 className="text-lg font-bold text-[#1E293B] mb-6">Portfolio Distribution</h2>
                  <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Paid', value: bookingSummary?.total_paid_amount || 0, color: '#10b981' },
                            { name: 'Balance', value: bookingSummary?.total_balance_amount || 0, color: '#f59e0b' },
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={6}
                          dataKey="value"
                          label={({ percent }) => `${(percent * 100).toFixed(1)}%`}
                          labelLine={false}
                        >
                          {[
                            { color: '#10b981' },
                            { color: '#f59e0b' },
                          ].map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                        </Pie>
                        <Tooltip
                          contentStyle={{ borderRadius: '12px', border: 'none', fontSize: '12px' }}
                          formatter={(value) => `RS ${value.toLocaleString()}`}
                        />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ paddingTop: '16px', fontSize: '11px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="max-w-4xl mx-auto space-y-6 pb-16">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex flex-col md:flex-row gap-8 items-center">
                <div className="relative group">
                  <div className="w-32 h-32 bg-slate-50 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-white shadow-lg">
                    {uploadingPhoto ? (
                      <Loader2 size={24} className="text-blue-500 animate-spin" />
                    ) : profileData?.profileImage ? (
                      <img src={profileData.profileImage} className="w-full h-full object-cover" alt="Profile" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-tr from-blue-600 to-indigo-700 flex items-center justify-center text-white text-4xl font-black">
                        {(profileData?.full_name || userName).charAt(0)}
                      </div>
                    )}
                  </div>
                  <label className="absolute -bottom-1 -right-1 bg-blue-600 text-white w-9 h-9 rounded-xl shadow-lg flex items-center justify-center cursor-pointer hover:bg-blue-700 border-2 border-white transition-transform active:scale-95">
                    <Camera size={16} />
                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                  </label>
                </div>
                <div className="flex-1 text-center md:text-left space-y-3">
                  <div>
                    <h2 className="text-2xl font-bold text-[#1E293B] leading-tight">{profileData?.full_name || userName}</h2>
                    <p className="text-blue-600 font-bold text-[10px] tracking-widest uppercase mt-0.5 bg-blue-50 w-fit px-2 py-0.5 rounded-md mx-auto md:mx-0">Premium Builder Profile</p>
                  </div>
                  <div className="flex flex-wrap justify-center md:justify-start gap-2.5">
                    <div className="px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-[10px] font-bold text-slate-500 flex items-center gap-1.5">
                      <Calendar size={12} className="text-blue-500" /> Member Since {profileData?.Date ? new Date(profileData.Date).toLocaleDateString() : "N/A"}
                    </div>
                    <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-lg text-[10px] font-bold text-emerald-600 flex items-center gap-1.5">
                      <ShieldCheck size={12} /> Verified
                    </div>
                  </div>
                  <div className="pt-1.5">
                    <button
                      disabled
                      className="px-6 py-2 bg-slate-200 text-slate-400 font-bold rounded-lg cursor-not-allowed shadow-md text-[13px]"
                    >
                      Update Details (Disabled)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SimpleInfoCard icon={<Mail className="text-blue-500" />} label="Email Address" value={profileData?.email || "No email available"} />
              <SimpleInfoCard icon={<Fingerprint className="text-purple-500" />} label="CNIC Number" value={profileData?.cnic || "Not provided"} />
              <SimpleInfoCard icon={<UserCheck className="text-emerald-500" />} label="Father's Name" value={profileData?.father_name || "Not provided"} />
              <SimpleInfoCard icon={<Phone className="text-rose-500" />} label="Mobile Number" value={profileData?.mobile || "Not provided"} />
              <div className="md:col-span-2">
                <SimpleInfoCard icon={<Home className="text-indigo-500" />} label="Primary Address" value={profileData?.address || "No address provided"} />
              </div>
            </div>

            <div className="p-5 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-between gap-4">
              <div>
                <p className="text-blue-800 font-bold text-xs mb-0.5">Having trouble viewing your data?</p>
                <p className="text-blue-600/70 text-[9px] font-medium italic">Data is fetched live from your secure records.</p>
              </div>
              <button onClick={fetchProfile} className="px-4 py-2 bg-white text-blue-700 font-bold rounded-lg shadow-sm hover:shadow-md transition-all text-[11px] whitespace-nowrap">
                Refresh Data
              </button>
            </div>
          </div>
        )}

        {/* {isEditModalOpen && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            ... modal content ...
          </div>
        )} */}
      </main>
    </div >
  );
}

export default function UserDashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin text-blue-600" size={32} /></div>}>
      <DashboardContent />
    </Suspense>
  );
}

function StatCard({ icon, label, value, note, color }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-all">
      <div className={`w-9 h-9 ${color} rounded-lg flex items-center justify-center mb-2.5 shadow-sm`}>
        {React.cloneElement(icon, { size: 16 })}
      </div>
      <p className="text-slate-400 text-[9px] font-bold uppercase tracking-wider mb-0.5">{label}</p>
      <h3 className="text-lg font-bold text-[#1E293B]">{value}</h3>
      <p className="text-slate-500 text-[8px] mt-1.5 font-bold bg-slate-50 w-fit px-1.5 py-0.5 rounded-md border border-slate-100">{note}</p>
    </div>
  );
}

function SimpleInfoCard({ icon, label, value }) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4 group hover:border-blue-200 transition-all h-full">
      <div className="w-11 h-11 bg-slate-50 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-blue-50 transition-colors shadow-sm">
        {React.cloneElement(icon, { size: 18 })}
      </div>
      <div className="overflow-hidden">
        <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest mb-0.5">{label}</p>
        <p className="text-[#1E293B] font-bold text-[14px] break-words line-clamp-1 group-hover:line-clamp-none transition-all">{value}</p>
      </div>
    </div>
  );
}