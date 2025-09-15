"use client"

import React from "react"
import { useEffect, useState, useTransition } from "react"
import {
    Search,
    Filter,
    MoreHorizontal,
    Eye,
    FileText,
    Download,
    DollarSign,
    TrendingUp,
    Clock,
    AlertTriangle,
    CheckCircle,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { useLoanStore } from "@/stores/useLoanManagementStore"
import { MEDIA_BASE_URL } from "@/lib/api"

// Updated Types to match API structure
interface Borrower {
    id: number
    name: string
    email: string
    phone: string
    photo_url: string | undefined
    date_of_birth: string
    ssn: string
    status: string
    role: string
    created_at: string
    updated_at: string
}

interface Lender {
    id: number
    name: string
    email: string
    phone: string
    photo_url: string | null
    status: string
    role: string
}

interface LoanRequest {
    id: number
    amount: string
    borrower_id: number
    deposit_amount: string
    duration_days: number
    status: string
    created_at: string
    funded_at: string | null
}

interface ApiLoan {
    id: number
    borrower_id: number
    lender_id: number
    loan_request_id: number
    principal_amount: string
    deposit_amount: string
    insurance_fee: string
    ccd_fee: string
    late_fee: string
    repayment_amount: string
    duration_days: number
    due_date: string
    funded_at: string | undefined
    repaid_at: string | undefined
    status: "active" | "pending" | "overdue" | "repaid" | "repaid_early" | "defaulted" | "in_collection"
    insurance_purchased: boolean
    days_overdue: number
    created_at: string
    updated_at: string
    borrower: Borrower
    lender: Lender
    loan_request: LoanRequest
    avatar?: string | undefined
}

// Transformed loan interface for component use
interface Loan {
    id: number
    borrowerName: string
    borrower: Borrower
    email: string
    phone: string
    loanAmount: number
    status: "active" | "pending" | "overdue" | "paidoff" | "early" | "ontime" | "incollection"
    paidAmount: number
    remainingAmount: number
    insurance: boolean
    avatar?: string | undefined
    dueDate?: string
    depositAmount: number
    insuranceFee: number
    ccdFee: number
    lateFee: number
    daysOverdue: number
    durationDays: number
    lenderName: string
    lenderEmail: string
    fundedAt: string | undefined
    repaidAt: string | undefined
}

interface StatCard {
    title: string
    value: string | number
    amount: string
    count: number
}

type TabType =
    | "totalLoans"
    | "pastLoans"
    | "activeLoans"
    | "earlyPaid"
    | "onTimePaid"
    | "overdueLoans"
    | "paidOffLoans"
    | "inCollection"

const LoanManagement: React.FC = () => {
    const [activeTab, setActiveTab] = useState<TabType>("totalLoans")
    const [currentPage, setCurrentPage] = useState<number>(1)
    const [searchQuery, setSearchQuery] = useState<string>("")
    const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null)
    const [isViewModalOpen, setIsViewModalOpen] = useState(false)
    const [isPending, startTransition] = useTransition()
    const [open, setOpen] = useState(false);
    const { fetchLoans, loans: apiLoans, pagination, loading } = useLoanStore()

    useEffect(() => {
        fetchLoans(currentPage)
    }, [currentPage])

    // Transform API loans to component format
    const transformApiLoan = (apiLoan: ApiLoan): Loan => {
        const principalAmount = parseFloat(apiLoan.principal_amount)
        const repaymentAmount = parseFloat(apiLoan.repayment_amount)
        const remainingAmount = principalAmount - repaymentAmount

        // Map API status to component status
        let componentStatus: Loan["status"]
        switch (apiLoan.status) {
            case "active":
                componentStatus = "active"
                break
            case "pending":
                componentStatus = "pending"
                break
            case "overdue":
                componentStatus = "overdue"
                break
            case "repaid":
                componentStatus = apiLoan.repaid_at && new Date(apiLoan.repaid_at) < new Date(apiLoan.due_date)
                    ? "early"
                    : "ontime"
                break
            case "repaid_early":
                componentStatus = "early"
                break
            case "defaulted":
                componentStatus = "paidoff"
                break
            case "in_collection":
                componentStatus = "incollection"
                break
            default:
                componentStatus = "active"
        }

        return {
            id: apiLoan.id,
            borrower: apiLoan?.borrower,
            borrowerName: apiLoan?.borrower?.name,
            email: apiLoan?.borrower?.email,
            phone: apiLoan?.borrower?.phone,
            loanAmount: principalAmount,
            status: componentStatus,
            paidAmount: repaymentAmount,
            remainingAmount: Math.max(0, remainingAmount),
            insurance: apiLoan.insurance_purchased,
            avatar: apiLoan.borrower?.photo_url,
            dueDate: apiLoan.due_date,
            depositAmount: parseFloat(apiLoan.deposit_amount),
            insuranceFee: parseFloat(apiLoan.insurance_fee),
            ccdFee: parseFloat(apiLoan.ccd_fee),
            lateFee: parseFloat(apiLoan.late_fee),
            daysOverdue: apiLoan.days_overdue,
            durationDays: apiLoan.duration_days,
            lenderName: apiLoan?.lender?.name,
            lenderEmail: apiLoan?.lender?.email,
            fundedAt: apiLoan.funded_at,
            repaidAt: apiLoan.repaid_at,
        }
    }

    // Transform API loans
    const loans: Loan[] = (apiLoans as ApiLoan[])?.map(transformApiLoan) || []

    const activeLoans = loans?.filter((l) => l.status === "active")
    const pendingLoans = loans?.filter((l) => l.status === "pending")
    const overdueLoans = loans?.filter((l) => l.status === "overdue")
    const paidOffLoans = loans?.filter((l) => l.status === "paidoff")
    const earlyPaidLoans = loans?.filter((l) => l.status === "early")
    const onTimeLoans = loans?.filter((l) => l.status === "ontime")
    const inCollectionLoans = loans?.filter((l) => l.status === "incollection")

    const totalLoanAmount = loans.reduce((sum, loan) => sum + loan.loanAmount, 0)
    const activeLoanAmount = activeLoans.reduce((sum, loan) => sum + loan.loanAmount, 0)
    const onTimePaidAmount = onTimeLoans.reduce((sum, loan) => sum + loan.loanAmount, 0)
    const overdueLoanAmount = overdueLoans.reduce((sum, loan) => sum + loan.loanAmount, 0)
    const paidOffAmount = paidOffLoans.reduce((sum, loan) => sum + loan.loanAmount, 0)

    const statCards: StatCard[] = [
        {
            title: "Total Loans",
            value: loans.length,
            amount: `$${totalLoanAmount.toLocaleString()}`,
            count: loans.length,
        },
        {
            title: "Active Loans",
            value: activeLoans.length,
            amount: `$${activeLoanAmount.toLocaleString()}`,
            count: activeLoans.length,
        },
        {
            title: "On-Time Paid",
            value: onTimeLoans.length,
            amount: `$${onTimePaidAmount.toLocaleString()}`,
            count: onTimeLoans.length,
        },
        {
            title: "Over Due Loans",
            value: overdueLoans.length,
            amount: `$${overdueLoanAmount.toLocaleString()}`,
            count: overdueLoans.length,
        },
        {
            title: "Paid Off Loans",
            value: paidOffLoans.length,
            amount: `$${paidOffAmount.toLocaleString()}`,
            count: paidOffLoans.length,
        },
    ]

    const getTabData = (tab: TabType): Loan[] => {
        switch (tab) {
            case "totalLoans":
                return loans
            case "activeLoans":
                return activeLoans
            case "pastLoans":
                return [...paidOffLoans, ...earlyPaidLoans, ...onTimeLoans]
            case "earlyPaid":
                return earlyPaidLoans
            case "onTimePaid":
                return onTimeLoans
            case "overdueLoans":
                return overdueLoans
            case "paidOffLoans":
                return paidOffLoans
            case "inCollection":
                return inCollectionLoans
            default:
                return loans
        }
    }

    const currentData: Loan[] = getTabData(activeTab)
    const filteredData: Loan[] = currentData.filter(
        (loan: Loan) =>
            loan?.borrowerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            loan?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            loan?.phone?.toLowerCase().includes(searchQuery.toLowerCase()),
    )

    const getStatusBadge = (status: Loan["status"]): React.JSX.Element => {
        const variants: Record<NonNullable<Loan["status"]>, string> = {
            active: "bg-blue-100 text-blue-800 hover:bg-blue-100",
            pending: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
            overdue: "bg-red-100 text-red-800 hover:bg-red-100",
            paidoff: "bg-green-100 text-green-800 hover:bg-green-100",
            early: "bg-cyan-100 text-cyan-800 hover:bg-cyan-100",
            ontime: "bg-blue-100 text-blue-800 hover:bg-blue-100",
            incollection: "bg-gray-100 text-gray-800 hover:bg-gray-100",
        }

        const labels: Record<NonNullable<Loan["status"]>, string> = {
            active: "Active",
            pending: "Pending",
            overdue: "Over due",
            paidoff: "Paid Off",
            early: "Early",
            ontime: "On-Time",
            incollection: "In Collection",
        }

        if (!status) {
            return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>
        }

        return <Badge className={variants[status]}>{labels[status]}</Badge>
    }

    const getInitials = (name: string): string => {
        return name
            .split(" ")
            .map((n: string) => n[0])
            .join("")
            .toUpperCase()
    }

    const formatDate = (dateString: string | undefined): string => {
        if (!dateString) return "N/A"
        return new Date(dateString).toLocaleDateString()
    }

    const handleTabChange = (value: string): void => {
        setActiveTab(value as TabType)
        setCurrentPage(1)
    }

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
        setSearchQuery(e.target.value)
        setCurrentPage(1)
    }

    const handleViewLoan = (loan: Loan): void => {
        setSelectedLoan(loan)
        setIsViewModalOpen(true)
        setOpen(false)
    }
    const handlePageChange = (page: number): void => {
        setCurrentPage(page)
    }
    const closeViewModal = (): void => {
        setIsViewModalOpen(false)
        setSelectedLoan(null)
    }

    const renderEmptyState = (tab: TabType): React.JSX.Element => {
        const emptyStates = {
            totalLoans: { icon: DollarSign, message: "No loans found" },
            activeLoans: { icon: TrendingUp, message: "No active loans found" },
            pastLoans: { icon: CheckCircle, message: "No past loans found" },
            earlyPaid: { icon: CheckCircle, message: "No early paid loans found" },
            onTimePaid: { icon: Clock, message: "No on-time paid loans found" },
            overdueLoans: { icon: AlertTriangle, message: "No overdue loans found" },
            paidOffLoans: { icon: CheckCircle, message: "No paid off loans found" },
            inCollection: { icon: AlertTriangle, message: "No loans in collection found" },
        }

        const { icon: Icon, message } = emptyStates[tab]

        return (
            <div className="flex flex-col items-center justify-center py-12">
                <Icon className="h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-500 text-lg font-medium">{message}</p>
                <p className="text-gray-400 text-sm mt-1">Loans will appear here when available</p>
            </div>
        )
    }

    const renderTable = (data: Loan[]): React.JSX.Element => {
        if (data.length === 0) {
            return renderEmptyState(activeTab)
        }

        return (
            <div className="overflow-x-auto ">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Lender Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Phone</TableHead>
                            <TableHead>Loan Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Paid Amount</TableHead>
                            <TableHead>Remaining Amount</TableHead>
                            <TableHead>Insurance</TableHead>
                            <TableHead>Due Date</TableHead>
                            <TableHead>Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data.map((loan: Loan) => (
                            <TableRow key={loan.id}>
                                <TableCell>
                                    <div className="flex items-center space-x-3">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage
                                                src={`${MEDIA_BASE_URL}/${loan?.borrower?.photo_url}` || "/placeholder.svg"}
                                                alt={loan.borrowerName}
                                            />
                                            <AvatarFallback className="text-xs">
                                                {getInitials(loan.borrowerName)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="font-medium">{loan.borrowerName}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="max-w-[200px] truncate">{loan.email}</TableCell>
                                <TableCell className="text-muted-foreground">{loan.phone}</TableCell>
                                <TableCell className="text-muted-foreground">
                                    ${loan.loanAmount.toFixed(2)}
                                </TableCell>
                                <TableCell>{getStatusBadge(loan.status)}</TableCell>
                                <TableCell className={loan.status === "overdue" ? "text-red-600" : ""}>
                                    {loan.paidAmount > 0 ? `$${loan.paidAmount.toFixed(2)}` : "—"}
                                </TableCell>
                                <TableCell className={loan.status === "overdue" ? "text-red-600 font-medium" : ""}>
                                    {loan.remainingAmount > 0 ? `$${loan.remainingAmount.toFixed(2)}` : "—"}
                                </TableCell>
                                <TableCell>
                                    <span className={loan.insurance ? "text-green-600" : "text-gray-500"}>
                                        {loan.insurance ? "Yes" : "No"}
                                    </span>
                                </TableCell>
                                <TableCell className="text-muted-foreground">
                                    {formatDate(loan.dueDate)}
                                </TableCell>
                                <TableCell>
                                    <Button className="bg-white text-black hover:bg-white border-1 cursor-pointer" onClick={() => handleViewLoan(loan)}>  <Eye className="h-4 w-4 mr-2" />
                                        View</Button>
                                    {/* <DropdownMenu > */}
                                    {/* <DropdownMenuTrigger asChild> */}
                                    {/* <Button variant="ghost" size="sm" disabled={isPending}> */}
                                    {/* <MoreHorizontal className="h-4 w-4" /> */}
                                    {/* </Button> */}
                                    {/* </DropdownMenuTrigger> */}
                                    {/* <DropdownMenuContent align="end"> */}
                                    {/* <DropdownMenuItem onClick={() => handleViewLoan(loan)}> */}
                                    {/* <Eye className="h-4 w-4 mr-2" /> */}
                                    {/* View Details */}
                                    {/* </DropdownMenuItem> */}
                                    {/* <!~~ <DropdownMenuItem> ~~> */}
                                    {/* <!~~ <FileText className="h-4 w-4 mr-2" /> ~~> */}
                                    {/* <!~~ View Contract ~~> */}
                                    {/* <!~~ </DropdownMenuItem> ~~> */}
                                    {/* <!~~ <DropdownMenuItem> ~~> */}
                                    {/* <!~~ <Download className="h-4 w-4 mr-2" /> ~~> */}
                                    {/* <!~~ Download Report ~~> */}
                                    {/* <!~~ </DropdownMenuItem> ~~> */}
                                    {/* </DropdownMenuContent> */}
                                    {/* </DropdownMenu> */}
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
            <div className="flex items-center justify-between flex-wrap gap-2 px-6 py-4 border-t">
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
            <div className="mb-6 flex items-center justify-between flex-wrap gap-2">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 mb-1">Loan Management (Tracker)</h1>
                    <p className="text-sm text-gray-600">
                        Monitor and manage all loan applications, active loans, and repayments
                    </p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
                    <Input placeholder="Search" className="pl-10 w-64" disabled={isPending} />
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                {statCards.map((stat: StatCard, index: number) => (
                    <Card key={index}>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">
                                {stat.title} ({stat.count})
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.amount}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Main Content */}
            <Card>
                <CardContent className="p-0 ">
                    <Tabs value={activeTab} onValueChange={handleTabChange}>
                        <div className="px-4 md:px-6 pt-6">
                            <TabsList
                                className="
                                bg-gray-200
                                        w-auto 
                                        flex-nowrap 
                                        overflow-x-auto 
                                        whitespace-nowrap 
                                        h-auto
                                        max-w-full
                                        gap-1
                                    "
                            >
                                <TabsTrigger
                                    value="totalLoans"
                                    className="text-xs px-2 py-2 shrink-0 data-[state=active]:bg-cyan-500 data-[state=active]:text-white"
                                >
                                    Total Loans
                                </TabsTrigger>
                                <TabsTrigger
                                    value="pastLoans"
                                    className="text-xs px-2 py-2 shrink-0 data-[state=active]:bg-cyan-500 data-[state=active]:text-white"
                                >
                                    Past Loans
                                </TabsTrigger>
                                <TabsTrigger
                                    value="activeLoans"
                                    className="text-xs px-2 py-2 shrink-0 data-[state=active]:bg-cyan-500 data-[state=active]:text-white"
                                >
                                    Active Loans
                                </TabsTrigger>
                                <TabsTrigger
                                    value="earlyPaid"
                                    className="text-xs px-2 py-2 shrink-0 data-[state=active]:bg-cyan-500 data-[state=active]:text-white"
                                >
                                    Early Paid
                                </TabsTrigger>
                                <TabsTrigger
                                    value="onTimePaid"
                                    className="text-xs px-2 py-2 shrink-0 data-[state=active]:bg-cyan-500 data-[state=active]:text-white"
                                >
                                    On-time Paid
                                </TabsTrigger>
                                <TabsTrigger
                                    value="overdueLoans"
                                    className="text-xs px-2 py-2 shrink-0 data-[state=active]:bg-cyan-500 data-[state=active]:text-white"
                                >
                                    Overdue Loans
                                </TabsTrigger>
                                <TabsTrigger
                                    value="paidOffLoans"
                                    className="text-xs px-2 py-2 shrink-0 data-[state=active]:bg-cyan-500 data-[state=active]:text-white"
                                >
                                    Paid Off Loans
                                </TabsTrigger>
                                <TabsTrigger
                                    value="inCollection"
                                    className="text-xs px-2 py-2 shrink-0 data-[state=active]:bg-cyan-500 data-[state=active]:text-white"
                                >
                                    In Collection
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        {/* Search and Filter */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-4 md:px-6 py-4 border-b gap-4">
                            <div className="flex items-center space-x-2 w-full sm:w-auto">
                                <div className="relative flex-1 sm:flex-none">
                                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                                    <Input
                                        placeholder="Search loans..."
                                        value={searchQuery}
                                        onChange={handleSearchChange}
                                        className="pl-8 w-full sm:w-64"
                                        disabled={isPending}
                                    />
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                {/* <Button variant="outline" size="sm" disabled={isPending}> */}
                                {/* <Filter className="h-4 w-4 mr-2" /> */}
                                {/* Filter */}
                                {/* </Button> */}
                                {/* <Button variant="outline" size="sm" disabled={isPending}> */}
                                {/* <Download className="h-4 w-4 mr-2" /> */}
                                {/* Export Reports */}
                                {/* </Button> */}
                            </div>
                        </div>

                        {/* Tab Contents */}
                        {[
                            "totalLoans",
                            "pastLoans",
                            "activeLoans",
                            "earlyPaid",
                            "onTimePaid",
                            "overdueLoans",
                            "paidOffLoans",
                            "inCollection",
                        ].map((tab) => (
                            <TabsContent key={tab} value={tab} className="m-0">
                                {loading || isPending ? (
                                    <div className="flex items-center justify-center py-12">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
                                    </div>
                                ) : (
                                    renderTable(filteredData)
                                )}

                            </TabsContent>
                        ))}

                        {/* Pagination */}
                        {renderPagination()}
                    </Tabs>
                </CardContent>
            </Card>

            {/* View Loan Details Modal */}
            <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
                <DialogContent className="max-h-[90%] md:max-w-[600px] overflow-auto rounded-sm">
                    <DialogHeader>
                        <DialogTitle>Loan Details</DialogTitle>
                        <DialogDescription>View detailed information about the selected loan.</DialogDescription>
                    </DialogHeader>
                    {selectedLoan && (
                        <div className="grid gap-4 py-4">
                            <div className="flex items-center space-x-4">
                                <Avatar className="h-16 w-16">
                                    <AvatarImage
                                        src={selectedLoan.avatar || "/placeholder.svg"}
                                        alt={selectedLoan.borrowerName}
                                    />
                                    <AvatarFallback className="text-lg">
                                        {getInitials(selectedLoan.borrowerName)}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <h3 className="text-lg font-semibold">{selectedLoan.borrowerName}</h3>
                                    <div className="mt-1">{getStatusBadge(selectedLoan.status)}</div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Email</label>
                                    <p className="text-sm">{selectedLoan.email}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Phone</label>
                                    <p className="text-sm">{selectedLoan.phone}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Loan Amount</label>
                                    <p className="text-sm">${selectedLoan.loanAmount.toFixed(2)}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Deposit Amount</label>
                                    <p className="text-sm">${selectedLoan.depositAmount.toFixed(2)}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Paid Amount</label>
                                    <p className="text-sm">${selectedLoan.paidAmount.toFixed(2)}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Remaining Amount</label>
                                    <p className="text-sm">${selectedLoan.remainingAmount.toFixed(2)}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Insurance</label>
                                    <p className="text-sm">{selectedLoan.insurance ? "Yes" : "No"}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Insurance Fee</label>
                                    <p className="text-sm">${selectedLoan.insuranceFee.toFixed(2)}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Due Date</label>
                                    <p className="text-sm">{formatDate(selectedLoan.dueDate)}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Duration (Days)</label>
                                    <p className="text-sm">{selectedLoan.durationDays}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Days Overdue</label>
                                    <p className="text-sm">{selectedLoan.daysOverdue}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Lender</label>
                                    <p className="text-sm">{selectedLoan.lenderName}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Funded At</label>
                                    <p className="text-sm">{formatDate(selectedLoan.fundedAt)}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Repaid At</label>
                                    <p className="text-sm">{formatDate(selectedLoan.repaidAt)}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Loan ID</label>
                                    <p className="text-sm">#{selectedLoan.id}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Late Fee</label>
                                    <p className="text-sm">${selectedLoan.lateFee.toFixed(2)}</p>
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
        </div>
    )
}

export default LoanManagement