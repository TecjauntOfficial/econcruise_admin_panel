"use client"

import React, { useEffect, useState, useTransition } from "react"
import { Search, Filter, MoreHorizontal, Eye, Trash2, Users, UserCheck, UserX, UserMinus, Clock, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { useUserStore } from "@/stores/useUserManagmentStore"
import { toastWithSound } from "@/utils/toastWithSound"
import { User } from "@/types/userManagement"
import formatLocalDate from "@/utils/yyyy-mm-dd"
import { MEDIA_BASE_URL } from "@/lib/api"

// Types
// interface User {
//     id: number
//     name: string
//     email: string
//     ssn: string
//     registeredOn: string
//     status: "approved" | "pending" | "rejected" | "locked"
//     avatar: string
// }

interface StatCard {
    title: string
    value: string | number
}

type TabType = "totalUsers" | "approvedAccounts" | "pendingSignups" | "rejectedAccounts" | "lockedAccounts"

const UserManagement: React.FC = () => {
    const [activeTab, setActiveTab] = useState<TabType>("totalUsers")
    const [currentPage, setCurrentPage] = useState<number>(1)
    const [searchQuery, setSearchQuery] = useState<string>("")
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [isViewModalOpen, setIsViewModalOpen] = useState(false)
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [isReasonModalOpen, setIsReasonModalOpen] = useState(false)
    const [userToDelete, setUserToDelete] = useState<User | null>(null)
    const [userForReason, setUserForReason] = useState<User | null>(null)
    const [reasonAction, setReasonAction] = useState<"lock" | "reject" | null>(null)
    const [reason, setReason] = useState<string>("")
    const [isPending, startTransition] = useTransition()

    const { users, loading, error, fetchUsers, updateUserStatus, deleteUser, pagination } = useUserStore()

    // Fetch users when component mounts or page/tab changes
    useEffect(() => {
        startTransition(async () => {
            await fetchUsers(currentPage)
        })
    }, [currentPage, fetchUsers])

    const pendingUsers = users.filter((u) => u.status === "under_review")
    const rejectedUsers = users.filter((u) => u.status === "rejected")
    const approvedUsers = users.filter((u) => u.status === "approved")
    const lockedUsers = users.filter((u) => u.status === "locked")

    const statCards: StatCard[] = [
        { title: "Total Users", value: pagination?.total || users.length },
        { title: "Pending Signups", value: pendingUsers.length },
        { title: "Total Rejected Accounts", value: rejectedUsers.length },
        { title: "Locked Accounts", value: lockedUsers.length },
    ]

    const getTabData = (tab: TabType): User[] => {
        switch (tab) {
            case "totalUsers":
                return users
            case "approvedAccounts":
                return approvedUsers
            case "pendingSignups":
                return pendingUsers
            case "rejectedAccounts":
                return rejectedUsers
            case "lockedAccounts":
                return lockedUsers
            default:
                return users
        }
    }

    const currentData: User[] = getTabData(activeTab)
    const filteredData: User[] = currentData.filter(
        (user: User) =>
            user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase()),
    )

    const getStatusBadge = (status: User["status"]): React.JSX.Element => {
        const variants: Record<NonNullable<User["status"]>, string> = {
            approved: "bg-green-100 text-green-800 hover:bg-green-100",
            pending: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
            rejected: "bg-red-100 text-red-800 hover:bg-red-100",
            locked: "bg-gray-100 text-gray-800 hover:bg-gray-100",
        };

        if (!status) {
            return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>;
        }

        return (
            <div className="flex flex-col items-start">
                <Badge className={variants[status]}>
                    {status === "pending"
                        ? "Under Review"
                        : status.charAt(0).toUpperCase() + status.slice(1)}
                </Badge>
                {/* {status === "pending" && ( */}
                {/* <span className="text-xs text-gray-500">from email by user</span> */}
                {/* )} */}
            </div>
        );
    };


    const getStatusColor = (status: string): string => {
        const colors: Record<string, string> = {
            approved: "text-green-600",
            pending: "text-yellow-600",
            rejected: "text-red-600",
            locked: "text-gray-600",
        }
        return colors[status] || "text-gray-600"
    }

    const getInitials = (name: string): string => {
        return name
            .split(" ")
            .map((n: string) => n[0])
            .join("")
            .toUpperCase()
    }

    const handleTabChange = (value: string): void => {
        setActiveTab(value as TabType)
        setCurrentPage(1)
    }

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
        setSearchQuery(e.target.value)
        setCurrentPage(1)
    }

    const handlePageChange = (page: number): void => {
        setCurrentPage(page)
    }

    const handleViewUser = (user: User): void => {
        setSelectedUser(user)
        setIsViewModalOpen(true)
    }

    const handleDeleteUser = (user: User): void => {
        setUserToDelete(user)
        setIsDeleteModalOpen(true)
    }

    const handleStatusChangeWithReason = (user: User, newStatus: "lock" | "reject"): void => {

        setUserForReason(user)
        setReasonAction(newStatus)
        setReason("")
        setIsReasonModalOpen(true)
    }

    const handleStatusChange = async (userId: number, newStatus: string): Promise<void> => {

        try {
            const payload: Record<string, string> = {
                status: newStatus,
            };
            const res = await updateUserStatus(userId, payload); // returns { success?: string; error?: string }
            if (res.success) {
                toastWithSound.success(res.success);
            } else if (res.error) {
                toastWithSound.error(res.error);
            } else {
                toastWithSound.success(`User status updated to ${newStatus} successfully.`);
            }
        } catch (error: any) {
            toastWithSound.error(error?.message || "Failed to update user status");
        }
    };

    const handleStatusChangeWithReasonSubmit = async (): Promise<void> => {
        // ✅ Validate required fields
        if (!userForReason || !reasonAction || !reason.trim()) {
            toastWithSound.error("Please provide a reason");
            return;
        }

        try {
            // ✅ Determine status and reason key dynamically
            const isLock = reasonAction === "lock";
            const newStatus = isLock ? "locked" : "rejected";
            const reasonKey = isLock ? "lock_reason" : "rejection_reason";

            // ✅ Build payload for API
            const payload: Record<string, string> = {
                status: newStatus,
                [reasonKey]: reason.trim(),
            };

            // ✅ Call API (update your store method to accept payload if needed)
            const res = await updateUserStatus(userForReason.id, payload);

            // ✅ Handle response
            if (res?.success) {
                toastWithSound.success(res.success);
            } else if (res?.error) {
                toastWithSound.error(res.error);
            } else {
                toastWithSound.success(
                    `User ${isLock ? "locked" : "rejected"} successfully.`
                );
            }

            // ✅ Reset modal state
            setIsReasonModalOpen(false);
            setUserForReason(null);
            setReasonAction(null);
            setReason("");
        } catch (error: any) {
            toastWithSound.error(error?.message || `Failed to ${reasonAction} user`);
        }
    };


    const confirmDelete = async (): Promise<void> => {
        if (userToDelete) {
            try {
                await deleteUser(userToDelete.id)
                toastWithSound.success(`User ${userToDelete.status === "pending" ? "rejected" : "deleted"} successfully.`)
                setIsDeleteModalOpen(false)
                setUserToDelete(null)
            } catch (error: any) {
                toastWithSound.error(error?.message || "Failed to delete user")
            }
        }
    }

    const closeViewModal = (): void => {
        setIsViewModalOpen(false)
        setSelectedUser(null)
    }

    const closeDeleteModal = (): void => {
        setIsDeleteModalOpen(false)
        setUserToDelete(null)
    }

    const closeReasonModal = (): void => {
        setIsReasonModalOpen(false)
        setUserForReason(null)
        setReasonAction(null)
        setReason("")
    }

    const getActionText = (status: User["status"], isDelete = false): string => {
        if (isDelete) {
            return status === "pending" ? "Reject" : "Delete"
        }
        switch (status) {
            case "pending":
                return "Approve"
            case "locked":
                return "Unlock"
            case "rejected":
                return "Reactivate"
            default:
                return "Edit"
        }
    }

    const getAvailableStatusOptions = (currentStatus: User["status"]): string[] => {
        switch (currentStatus) {
            case "pending":
                return ["approved", "rejected"]
            case "locked":
                return ["approved"]
            case "rejected":
                return ["approved"]
            case "approved":
                return ["locked"] // Removed "rejected" as per requirement
            default:
                return []
        }
    }

    const renderStatusCell = (user: User): React.JSX.Element => {
        if (user.status === "under_review") {
            return (
                <Select value={user.status}
                    onValueChange={(value) => {
                        if (value === "rejected") {
                            // ✅ open reason modal and set current user & action
                            setUserForReason(user);
                            setReasonAction("reject");
                            setIsReasonModalOpen(true);
                        } else {
                            // ✅ directly handle other status changes
                            handleStatusChange(user.id, value);
                        }
                    }}

                    disabled={isPending}>
                    <SelectTrigger className="w-32">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="under_review">
                            <span className={getStatusColor("pending")}>Pending</span>
                        </SelectItem>
                        <SelectItem value="approved">
                            <span className={getStatusColor("approved")}>Approved</span>
                        </SelectItem>
                        <SelectItem value="rejected">
                            <span className={getStatusColor("rejected")}>Rejected</span>
                        </SelectItem>
                    </SelectContent>
                </Select>
            )
        }
        return getStatusBadge(user.status)
    }

    const renderEmptyState = (tab: TabType): React.JSX.Element => {
        const emptyStates = {
            totalUsers: { icon: Users, message: "No users found" },
            approvedAccounts: { icon: UserCheck, message: "No approved users found" },
            pendingSignups: { icon: Clock, message: "No pending signups found" },
            rejectedAccounts: { icon: UserX, message: "No rejected accounts found" },
            lockedAccounts: { icon: UserMinus, message: "No locked accounts found" },
        }

        const { icon: Icon, message } = emptyStates[tab]

        return (
            <div className="flex flex-col items-center justify-center py-12">
                <Icon className="h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-500 text-lg font-medium">{message}</p>
                <p className="text-gray-400 text-sm mt-1">Users will appear here when available</p>
            </div>
        )
    }

    const renderTable = (data: User[]): React.JSX.Element => {
        if (data.length === 0) {
            return renderEmptyState(activeTab)
        }

        return (
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>SSN#</TableHead>
                            <TableHead>Registered On</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data.map((user: User) => (
                            <TableRow key={user.id}>
                                <TableCell>
                                    <div className="flex items-center space-x-3">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={`${MEDIA_BASE_URL}/${user.photo_url}` || "/placeholder.svg"} alt={user.name} />
                                            <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
                                        </Avatar>
                                        <span className="font-medium">{user.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="max-w-[200px] truncate">{user.email}</TableCell>
                                <TableCell className="text-muted-foreground">{user.ssn || "—"}</TableCell>
                                <TableCell>{formatLocalDate(user.created_at)}</TableCell>
                                <TableCell>{renderStatusCell(user)}</TableCell>
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="sm" disabled={isPending}>
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => handleViewUser(user)}>
                                                <Eye className="h-4 w-4 mr-2" />
                                                View Details
                                            </DropdownMenuItem>
                                            {user.status !== "pending" &&
                                                getAvailableStatusOptions(user.status).map((status) => (
                                                    <DropdownMenuItem
                                                        key={status}
                                                        onClick={() => {

                                                            if (status === "locked") {
                                                                handleStatusChangeWithReason(user, "lock")
                                                            } else if (status == "rejected") {
                                                                handleStatusChangeWithReason(user, "reject")
                                                            }
                                                            else {
                                                                handleStatusChange(user.id, status)
                                                            }
                                                        }}
                                                        className={getStatusColor(status)}
                                                    >
                                                        {status === "approved" && "Approve"}
                                                        {status === "locked" && "Lock"}
                                                        {status === "rejected" && "Reject"}
                                                    </DropdownMenuItem>
                                                ))}
                                            <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteUser(user)}>
                                                <Trash2 className="h-4 w-4 mr-2" />
                                                {getActionText(user.status, true)}
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        )
    }

    const renderPagination = (): React.JSX.Element => {
        if (!pagination || pagination.last_page <= 1) return <></>

        const getVisiblePages = (): (number | string)[] => {
            const delta = 2
            const range: number[] = []
            const rangeWithDots: (number | string)[] = []

            for (
                let i = Math.max(2, pagination.current_page - delta);
                i <= Math.min(pagination.last_page - 1, pagination.current_page + delta);
                i++
            ) {
                range.push(i)
            }

            if (pagination.current_page - delta > 2) {
                rangeWithDots.push(1, "...")
            } else {
                rangeWithDots.push(1)
            }

            rangeWithDots.push(...range)

            if (pagination.current_page + delta < pagination.last_page - 1) {
                rangeWithDots.push("...", pagination.last_page)
            } else if (pagination.last_page > 1) {
                rangeWithDots.push(pagination.last_page)
            }

            return rangeWithDots
        }

        return (
            <div className="flex items-center justify-between px-6 py-4 border-t">
                <div className="text-sm text-muted-foreground">
                    Showing {pagination.from} to {pagination.to} of {pagination.total}
                </div>
                <div className="flex items-center space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(Math.max(1, pagination.current_page - 1))}
                        disabled={pagination.current_page === 1 || isPending}
                    >
                        Previous
                    </Button>
                    {getVisiblePages().map((page, index) => (
                        <React.Fragment key={index}>
                            {page === "..." ? (
                                <span className="text-muted-foreground px-2">...</span>
                            ) : (
                                <Button
                                    variant={pagination.current_page === page ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => handlePageChange(page as number)}
                                    className="w-8"
                                    disabled={isPending}
                                >
                                    {page}
                                </Button>
                            )}
                        </React.Fragment>
                    ))}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(Math.min(pagination.last_page, pagination.current_page + 1))}
                        disabled={pagination.current_page === pagination.last_page || isPending}
                    >
                        Next
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="p-4 md:p-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-gray-900 mb-1">User Management</h1>
                <p className="text-sm text-gray-600">Manage users across all of the printing and typesetting industry</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {statCards.map((stat: StatCard, index: number) => (
                    <Card key={index}>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">{stat.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Main Content */}
            <Card>
                <CardContent className="p-0">
                    <Tabs value={activeTab} onValueChange={handleTabChange}>
                        <div className="px-4  overflow-x-auto ">
                            <TabsList className="
                            bg-gray-200
                                        w-auto 
                                        flex-nowrap 
                                        overflow-x-auto 
                                        whitespace-nowrap 
                                        h-auto
                                        max-w-full
                                        gap-1
                                    ">
                                {[
                                    { value: "totalUsers", label: "Total Users" },
                                    { value: "approvedAccounts", label: "Approved" },
                                    { value: "pendingSignups", label: "Pending" },
                                    { value: "rejectedAccounts", label: "Rejected" },
                                    { value: "lockedAccounts", label: "Locked" },
                                ].map((tab) => (
                                    <TabsTrigger
                                        key={tab.value}
                                        value={tab.value}
                                        className="shrink-0 text-xs px-2 py-2 data-[state=active]:bg-sky-500 data-[state=active]:text-white"
                                    >
                                        {tab.label}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </div>

                        {/* Search and Filter */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-4 md:px-6 py-4 border-b gap-4">
                            <div className="flex items-center space-x-2 w-full sm:w-auto">
                                <div className="relative flex-1 sm:flex-none">
                                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                                    <Input
                                        placeholder="Search users..."
                                        value={searchQuery}
                                        onChange={handleSearchChange}
                                        className="pl-8 w-full sm:w-64"
                                        disabled={isPending}
                                    />
                                </div>
                            </div>
                            {/* <Button variant="outline" size="sm" disabled={isPending}> */}
                            {/* <Filter className="h-4 w-4 mr-2" /> */}
                            {/* Filter */}
                            {/* </Button> */}
                        </div>

                        <TabsContent value="totalUsers" className="m-0">
                            {loading || isPending ? (
                                <div className="flex items-center justify-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500"></div>
                                </div>
                            ) : (
                                renderTable(filteredData)
                            )}
                        </TabsContent>
                        <TabsContent value="approvedAccounts" className="m-0">
                            {loading || isPending ? (
                                <div className="flex items-center justify-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500"></div>
                                </div>
                            ) : (
                                renderTable(filteredData)
                            )}
                        </TabsContent>
                        <TabsContent value="pendingSignups" className="m-0">
                            {loading || isPending ? (
                                <div className="flex items-center justify-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500"></div>
                                </div>
                            ) : (
                                renderTable(filteredData)
                            )}
                        </TabsContent>
                        <TabsContent value="rejectedAccounts" className="m-0">
                            {loading || isPending ? (
                                <div className="flex items-center justify-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500"></div>
                                </div>
                            ) : (
                                renderTable(filteredData)
                            )}
                        </TabsContent>
                        <TabsContent value="lockedAccounts" className="m-0">
                            {loading || isPending ? (
                                <div className="flex items-center justify-center py-12">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500"></div>
                                </div>
                            ) : (
                                renderTable(filteredData)
                            )}
                        </TabsContent>

                        {/* Pagination */}
                        {renderPagination()}
                    </Tabs>
                </CardContent>
            </Card>

            {/* View User Details Modal */}
            <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>User Details</DialogTitle>
                        <DialogDescription>View detailed information about the selected user.</DialogDescription>
                    </DialogHeader>
                    {selectedUser && (
                        <div className="grid gap-4 py-4">
                            <div className="flex items-center space-x-4">
                                <Avatar className="h-16 w-16">
                                    <AvatarImage src={selectedUser.avatar || "/placeholder.svg"} alt={selectedUser.name} />
                                    <AvatarFallback className="text-lg">{getInitials(selectedUser.name)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <h3 className="text-lg font-semibold">{selectedUser.name}</h3>
                                    <div className="mt-1">{getStatusBadge(selectedUser.status)}</div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 gap-3">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Email</label>
                                    <p className="text-sm">{selectedUser.email}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">SSN</label>
                                    <p className="text-sm">{selectedUser.ssn || "Not provided"}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Registration Date</label>
                                    <p className="text-sm">{selectedUser.registeredOn}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">User ID</label>
                                    <p className="text-sm">#{selectedUser.id}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={closeViewModal}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Modal */}
            <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>Confirm Deletion</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to {userToDelete?.status === "pending" ? "reject" : "delete"} this user? This action
                            cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    {userToDelete && (
                        <div className="py-4">
                            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                                <Avatar className="h-10 w-10">
                                    <AvatarImage src={userToDelete.avatar || "/placeholder.svg"} alt={userToDelete.name} />
                                    <AvatarFallback className="text-sm">{getInitials(userToDelete.name)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-medium">{userToDelete.name}</p>
                                    <p className="text-sm text-gray-500">{userToDelete.email}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={closeDeleteModal}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={confirmDelete} disabled={isPending}>
                            {loading ? <Loader2 /> : userToDelete?.status === "pending" ? "Reject" : "Delete"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Reason Modal for Lock/Reject */}
            <Dialog open={isReasonModalOpen} onOpenChange={setIsReasonModalOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>{reasonAction === "lock" ? "Lock User" : "Reject User"}</DialogTitle>
                        <DialogDescription>
                            Please provide a reason for {reasonAction === "lock" ? "locking" : "rejecting"} this user.
                        </DialogDescription>
                    </DialogHeader>
                    {userForReason && (
                        <div className="grid gap-4 py-4">
                            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                                <Avatar className="h-10 w-10">
                                    <AvatarImage src={userForReason.avatar || "/placeholder.svg"} alt={userForReason.name} />
                                    <AvatarFallback className="text-sm">{getInitials(userForReason.name)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-medium">{userForReason.name}</p>
                                    <p className="text-sm text-gray-500">{userForReason.email}</p>
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="reason">Reason *</Label>
                                <Textarea
                                    id="reason"
                                    placeholder={`Enter reason for ${reasonAction === "lock" ? "locking" : "rejecting"} this user...`}
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    rows={4}
                                    className="resize-none"
                                />
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={closeReasonModal}>
                            Cancel
                        </Button>
                        <Button
                            variant={reasonAction === "lock" ? "default" : "destructive"}
                            onClick={handleStatusChangeWithReasonSubmit}
                            disabled={isPending || !reason.trim()}
                        >
                            {reasonAction === "lock" ? "Lock User" : "Reject User"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default UserManagement
