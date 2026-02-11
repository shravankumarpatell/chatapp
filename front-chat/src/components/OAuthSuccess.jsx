import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const OAuthSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [processing, setProcessing] = useState(true);

  useEffect(() => {
    const token = searchParams.get("token");
    const name = searchParams.get("name");
    const email = searchParams.get("email");
    const id = searchParams.get("id");
    const profileFullUrl = searchParams.get("profileFullUrl");

    if (token && email) {
      const userData = {
        id,
        name,
        email,
        profileFullUrl,
      };
      login(userData, token);
      toast.success("Login successful!");
      navigate("/");
    } else {
      toast.error("OAuth login failed. Missing token.");
      navigate("/login");
    }
    setProcessing(false);
  }, []);

  if (processing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400 text-lg font-medium">
            Completing login...
          </p>
        </div>
      </div>
    );
  }

  return null;
};

export default OAuthSuccess;
