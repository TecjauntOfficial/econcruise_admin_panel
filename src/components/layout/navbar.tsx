"use client";

import { Menu, Bell, ChevronDown, Loader2 } from "lucide-react";
import { useSidebarToggle } from "@/hooks/useSidebarToggle";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import Breadcrumbs from "../Breadcrumb";
import ProfileScreen from "../profile";
import { MEDIA_BASE_URL } from "@/lib/api";
import NotificationDialog from "../Notification-panel";
import NotificationPanel from "../Notification-panel";


export default function Navbar() {
  const { logout, user } = useAuth();
  const { toggleSidebar } = useSidebarToggle();
  const router = useRouter();

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false); // ✅ new state
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handelLogoutModel = async () => {
    setMenuOpen(false);
    setShowLogoutModal(true);
  };

  const handleConfirmLogout = async () => {
    setLoading(true);
    try {
      await logout();
      setShowLogoutModal(false);
      router.push("/");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handelopenProfile = () => {
    setMenuOpen(false);
    setTimeout(() => {
      setShowProfileModal(true);
    }, 50);
  };

  return (
    <>
      <header className="h-16 px-4 flex items-center justify-between bg-white border-b shadow-sm">
        <div className="flex items-center gap-3">
          <Button
            size="icon"
            variant="outline"
            className="md:hidden"
            onClick={toggleSidebar}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <span className="text-sm text-muted-foreground">
            <Breadcrumbs />
          </span>
        </div>

        <div className="relative flex items-center gap-4">
          {/* ✅ Bell icon opens Notification Modal */}
          <Bell
            className="h-5 w-5 text-muted-foreground cursor-pointer"
            onClick={() => setShowNotificationModal(true)}
          />
          <NotificationPanel isOpen={showNotificationModal} onClose={() => setShowNotificationModal(false)} />

          <DropdownMenu onOpenChange={(open) => setMenuOpen(open)}>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 cursor-pointer focus:outline-none">
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={
                      user?.photo_url
                        ? `${MEDIA_BASE_URL}/${user.photo_url}`
                        : "/avatar.jpg"
                    }
                    alt={user?.name || "User"}
                  />
                  <AvatarFallback>{user?.name?.[0] || "U"}</AvatarFallback>
                </Avatar>
                <span className="font-medium text-sm">
                  {user?.name || "User Name"}
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${menuOpen ? "rotate-180" : ""
                    }`}
                />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={() => handelopenProfile()}>
                View Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handelLogoutModel()}>
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* ✅ Logout Confirmation Dialog */}
      <Dialog open={showLogoutModal} onOpenChange={setShowLogoutModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Logout</DialogTitle>
          </DialogHeader>
          <p>Are you sure you want to log out?</p>
          <DialogFooter className="mt-4">
            <Button
              variant="outline"
              onClick={() => setShowLogoutModal(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmLogout}
              disabled={loading}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? "Logging out..." : "Logout"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ✅ Profile Modal */}
      <Dialog open={showProfileModal} onOpenChange={setShowProfileModal}>
        <DialogContent className="sm:max-w-5xl overflow-auto max-h-[90%]">
          <ProfileScreen />
        </DialogContent>
      </Dialog>

      {/* ✅ Notifications Modal */}

    </>
  );
}
