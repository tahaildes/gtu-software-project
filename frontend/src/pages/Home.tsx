// src/pages/Home.tsx
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const Home: React.FC = () => {
  const auth = useAuth();
  console.log("Home rendered");
  return (
    <div className="max-w-4xl mx-auto p-8">
      <h2 className="text-3xl font-bold">Welcome to CampusLink</h2>
      <p className="mt-4">
        This is the landing page. You can explore as a guest or login to access
        more features.
      </p>

      <div className="mt-6 space-x-3">
        {!auth.token ? (
          <>
            <Link
              to="/login"
              className="px-4 py-2 rounded bg-teal-600 text-white"
            >
              Log in
            </Link>
            <button className="px-4 py-2 rounded border">
              Explore as guest
            </button>
          </>
        ) : (
          <>
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded bg-teal-600 text-white"
            >
              Go to Dashboard
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
