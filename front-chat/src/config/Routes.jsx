import React from "react";
import { Routes, Route } from "react-router";
import ChatPage from "../components/ChatPage";
import Home from "../components/Home";
import Login from "../components/Login";
import Signup from "../components/Signup";
import OAuthSuccess from "../components/OAuthSuccess";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/chat" element={<ChatPage />} />
      <Route path="/oauth/success" element={<OAuthSuccess />} />
      <Route path="/about" element={<h1>This is about page</h1>} />
      <Route path="*" element={<h1>404 Page Not Found</h1>} />
    </Routes>
  );
};

export default AppRoutes;
