"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, AlertTriangle, TrendingUp, CheckCircle, DollarSign, Bell } from "lucide-react";
import useNotificationStore from "@/stores/useNotificationStore";
// import { useRouter } from "next/router";
// import useNotificationStore from "@/store/useNotificationStore";
// import { useNavigate } from "react-router-dom";

const iconMap = {
    investment_approved: { icon: AlertTriangle, color: "text-yellow-600 bg-yellow-100" },
    roi_received: { icon: TrendingUp, color: "text-green-600 bg-green-100" },
    payment_completed: { icon: CheckCircle, color: "text-green-600 bg-green-100" },
    default: { icon: DollarSign, color: "text-blue-600 bg-blue-100" },
};

function formatTimeAgo(dateString: string) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays >= 1) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    if (diffHours >= 1) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
}

export default function NotificationPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    // const router = useRouter();
    const { notifications, pagination, fetchNotifications, markAsRead } = useNotificationStore();
    const [activeFilter, setActiveFilter] = useState<"all" | "unread">("all");

    useEffect(() => {
        if (isOpen) {
            fetchNotifications(1, 15);
        }
    }, [isOpen, fetchNotifications]);


    const unreadCount = notifications.filter((n) => !n.read_at).length;

    const filteredNotifications = notifications.filter((n) =>
        activeFilter === "unread" ? !n.read_at : true
    );

    const handleNotificationClick = async (notification: any) => {
        await markAsRead(notification.id);

        // if (notification.type === "profile_update_self") {
        //     router.push("/profile");
        // } else if (notification.type === "cycle_completion") {
        //     router.push("/investment");
        // }
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="fixed inset-0 top-16 bg-white/30 backdrop-blur-sm z-[60]" onClick={onClose} />

            <div className="fixed right-0 top-16 h-full w-full max-w-md bg-white shadow-xl z-[70] rounded-xl">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                    <div className="flex items-center gap-2">
                        <h2 className="text-lg font-semibold text-[#102618]">Notifications</h2>
                        {unreadCount > 0 && (
                            <Badge className="bg-red-500 hover:bg-red-600 text-white">{unreadCount}</Badge>
                        )}
                    </div>
                    <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0">
                        <X className="h-4 w-4" />
                    </Button>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-4 px-4 py-2 border-b">
                    <Button
                        variant="ghost"
                        size="sm"
                        className={`p-0 h-auto font-medium ${activeFilter === "unread"
                            ? "text-sky-500 border-b-2 rounded-none border-sky-500"
                            : "text-[#102618]"}`}
                        onClick={() => setActiveFilter("unread")}
                    >
                        Unread
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className={`p-0 h-auto font-medium ${activeFilter === "all"
                            ? "text-sky-500 border-b-2 rounded-none border-sky-500"
                            : "text-[#102618]"}`}
                        onClick={() => setActiveFilter("all")}
                    >
                        All
                    </Button>
                </div>

                {/* Notifications */}
                <ScrollArea className="flex-1 h-[calc(85vh-120px)]">
                    <div className="p-4 space-y-4">
                        {filteredNotifications.length > 0 ? (
                            filteredNotifications.map((n) => {
                                // const { icon: IconComponent, color } = iconMap[n.type] || iconMap.default;
                                return (
                                    <div
                                        key={n.id}
                                        onClick={() => handleNotificationClick(n)}
                                        className={`p-3 rounded-lg border cursor-pointer hover:bg-[#F9F6EC] transition ${!n.read_at ? "bg-[#F9F6EC] border-sky-100" : "bg-white border-sky-100"
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between">
                                                    <h4 className="text-sm font-medium text-sky-500">{n.title}</h4>
                                                    {!n.read_at && <div className="h-2 w-2 bg-sky-500 rounded-full mt-1" />}
                                                </div>
                                                <p className="text-sm font-medium text-[#102618]">{n.message}</p>
                                                <p className="text-xs text-[#102618]">{formatTimeAgo(n.created_at)}</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="text-center py-8">
                                <Bell className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                                <h3 className="text-sm font-medium">No notifications</h3>
                                <p className="text-sm text-gray-500">
                                    {activeFilter === "unread" ? "No unread notifications" : "You're all caught up!"}
                                </p>
                            </div>
                        )}

                        {pagination?.next_page_url && (
                            <div className="flex justify-center pt-4">
                                <Button variant="outline" size="sm" onClick={() => fetchNotifications((pagination.current_page ?? 1) + 1)}>
                                    Show More
                                </Button>
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </div>
        </>
    );
}
