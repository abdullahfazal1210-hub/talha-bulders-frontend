import axios from "axios";

export const UserRegister = async (full_name, email, password, cnic, father_name, address, mobile) => {
  try {
    const res = await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/register`, {
      full_name,
      email,
      password,
      cnic,
      father_name,
      address,
      mobile
    }, { withCredentials: true });

    console.log("Success:", res.data);
    return res.data;

  } catch (err) {
    if (err.response && err.response.data) {
      console.log("Backend Error:", err.response.data.message || err.response.data);
      return { error: err.response.data.message || "Unknown error from backend" };
    } else {
      console.log("Network / Axios Error:", err.message);
      return { error: err.message };
    }
  }
};

export const SendOtp = async (email, cnic) => {
  try {
    const res = await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/send-otp`, { email, cnic });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) {
      return { error: err.response.data.message || "Failed to send OTP" };
    }
    return { error: err.message };
  }
};

export const VerifyOtp = async (email, otp) => {
  try {
    const res = await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/verify-otp`, { email, otp });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) {
      return { error: err.response.data.message || "Invalid OTP" };
    }
    return { error: err.message };
  }
};

export const UserLogin = (cnic, password) => {
  return axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/login`, { cnic, password }, {
    withCredentials: true
  })
}

// Check if user has valid session
export const CheckSession = async () => {
  try {
    const res = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/user/profile`, {
      withCredentials: true
    });
    return { success: true, user: res.data.user };
  } catch (err) {
    return { success: false, error: err.message };
  }
};

export const VerifyCustomer = async (cnic) => {
  try {
    // Call our internal proxy route
    const res = await axios.get(`/api/proxy?cnic=${cnic}`);

    console.log("Verification Response Raw:", res.data);

    // Frappe/ERPNext often returns data in a 'message' property
    if (res.data.message) {
      return res.data; // Expected happy path
    }

    // Check for specific server messages indicating error even with 200 OK
    if (res.data._server_messages) {
      try {
        const messages = JSON.parse(res.data._server_messages);
        const errorObj = JSON.parse(messages[0]);
        return { error: errorObj.message };
      } catch (e) {
        console.error("Error parsing server messages:", e);
        return { error: "Unknown error from backend" };
      }
    }

    // If response is just the object (sometimes happens)
    if (res.data && (res.data.name || res.data.customer_name || res.data.full_name)) {
      return { message: res.data };
    }

    // Build a fallback if structure is unexpected but no explicit error
    return { error: "CNIC may be invalid or Customer not found." };

  } catch (err) {
    console.log("Verification Error:", err);
    // Ensure we extract error from proxy response
    if (err.response && err.response.data) {

      if (err.response.data._server_messages) {
        try {
          const messages = JSON.parse(err.response.data._server_messages);
          const errorObj = JSON.parse(messages[0]);
          return { error: errorObj.message };
        } catch (e) { }
      }

      if (err.response.data.exception) {
        const parts = err.response.data.exception.split(':');
        const msg = parts.length > 1 ? parts[1].trim() : parts[0];
        return { error: msg };
      }

      return { error: err.response.data.message || err.response.data.error || "Error verifying CNIC" };
    }
    return { error: err.message };
  }
};

export const ForgotPasswordSendOtp = async (cnic) => {
  try {
    const res = await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/forgot-password-send-otp`, { cnic });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) {
      return { error: err.response.data.message || "Failed to send reset OTP" };
    }
    return { error: err.message };
  }
};

export const ResetPassword = async (email, password) => {
  try {
    const res = await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/reset-password`, { email, password });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) {
      return { error: err.response.data.message || "Failed to reset password" };
    }
    return { error: err.message };
  }
};

export const ChangePassword = async (oldPassword, newPassword) => {
  try {
    const res = await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/change-password`, { oldPassword, newPassword }, { withCredentials: true });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) {
      return { error: err.response.data.message || "Failed to change password" };
    }
    return { error: err.message };
  }
};
