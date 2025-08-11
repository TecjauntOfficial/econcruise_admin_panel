import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";

type User = {
  name: string;
  email?: string;
  role?: string;
};

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
 const router = useRouter(); 


  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/login");
    else {
      // Set mock or fetched user data
      setUser({ name: "Admin" }); // ✅ now valid
    }
  }, []);

  return { user };
};
