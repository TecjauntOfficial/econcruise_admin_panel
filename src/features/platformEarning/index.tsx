"use client"

import { useEffect, useState } from "react"
import { Search, FileText, Eye, Trash2, Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { usePlatformEarningStore, type LoanData } from "@/stores/usePlatformEarningStore"
import { EarningBreakdownChart } from "./EarningBreakdown"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MEDIA_BASE_URL } from "@/lib/api"
// import { EarningBreakdownChart } from "./earning-breakdown-chart"

export default function PlatformEarningDashboard() {
    const {
        platformEarnings,
        timeBasedEarnings,
        loanData,
        pagination,
        activeTab,
        currentPage,
        isLoading,
        error,
        searchQuery,
        fetchPlatformData,
        setActiveTab,
        setCurrentPage,
        setSearchQuery,
        deleteLoan,
        clearError,
    } = usePlatformEarningStore()

    const [viewModalOpen, setViewModalOpen] = useState(false)
    const [deleteModalOpen, setDeleteModalOpen] = useState(false)
    const [selectedLoan, setSelectedLoan] = useState<LoanData | null>(null)
    console.log(loanData)

    // Fetch initial data
    useEffect(() => {
        fetchPlatformData()
    }, [fetchPlatformData])

    const handleViewClick = (loan: LoanData) => {
        setSelectedLoan(loan)
        setViewModalOpen(true)
    }

    const handleDeleteClick = (loan: LoanData) => {
        setSelectedLoan(loan)
        setDeleteModalOpen(true)
    }

    const handleDeleteConfirm = async () => {
        if (selectedLoan) {
            await deleteLoan(selectedLoan.loan_id)
            setDeleteModalOpen(false)
            setSelectedLoan(null)
        }
    }

    const getStatusBadgeVariant = (status: string) => {
        return status === "active" ? "default" : "secondary"
    }

    const getTypeColor = (type: string) => {
        switch (type) {
            case "Late Fee":
                return "text-orange-600"
            case "Insurance Income":
                return "text-green-600"
            case "CCD Charges":
                return "text-[#04B4DB]"
            case "Total Deposits":
                return "text-purple-600"
            default:
                return "text-gray-600"
        }
    }

    const formatCurrency = (amount: string | number) => {
        const num = typeof amount === "string" ? Number?.parseFloat(amount) : amount
        return `$${num?.toFixed(2)}`
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        })
    }

    const getTransactionType = (loan: LoanData) => {
        if (Number.parseFloat(loan.insurance_fee) > 0) return "Insurance Income"
        if (Number.parseFloat(loan.late_fee) > 0) return "Late Fee"
        if (Number.parseFloat(loan.ccd_fee) > 0) return "CCD Charges"
        return "Total Deposits"
    }

    const getTransactionAmount = (loan: LoanData) => {
        const insurance = Number.parseFloat(loan.insurance_fee)
        const late = Number.parseFloat(loan.late_fee)
        const ccd = Number.parseFloat(loan.ccd_fee)

        if (insurance > 0) return formatCurrency(insurance)
        if (late > 0) return formatCurrency(late)
        if (ccd > 0) return formatCurrency(ccd)
        return formatCurrency(loan.principal_amount)
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
                <Card className="w-full max-w-md">
                    <CardContent className="p-6 text-center">
                        <p className="text-red-600 mb-4">{error}</p>
                        <Button
                            onClick={() => {
                                clearError()
                                fetchPlatformData()
                            }}
                        >
                            Try Again
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="mx-auto max-w-8xl space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Platform Earning</h1>
                        <p className="text-sm text-gray-500">Here's a quick summary total of the fintech and investment industry</p>
                    </div>
                    {/* <div className="relative"> */}
                    {/* <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /> */}
                    {/* <Input */}
                    {/* placeholder="Search" */}
                    {/* className="w-64 pl-10" */}
                    {/* value={searchQuery} */}
                    {/* onChange={(e) => setSearchQuery(e.target.value)} */}
                    {/* /> */}
                    {/* </div> */}
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                                    <p className="text-2xl font-bold">
                                        {platformEarnings ? formatCurrency(platformEarnings.total_earnings) : "$0.00"}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Insurance Income</p>
                                    <p className="text-2xl font-bold">
                                        {platformEarnings ? formatCurrency(platformEarnings.breakdown.insurance_fees) : "$0.00"}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Late Payment Fees</p>
                                    <p className="text-2xl font-bold">
                                        {platformEarnings ? formatCurrency(platformEarnings.breakdown.late_fees) : "$0.00"}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">CCD Charges</p>
                                    <p className="text-2xl font-bold">
                                        {platformEarnings ? formatCurrency(platformEarnings.breakdown.ccd_charges) : "$0.00"}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Platform Revenue */}
                    <div className="lg:col-span-2">
                        <Card className="h-80">
                            <CardHeader>
                                <CardTitle>Platform Revenue</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {timeBasedEarnings ? (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Source</TableHead>
                                                <TableHead>Total Earned</TableHead>
                                                <TableHead>Last Week</TableHead>
                                                <TableHead>Last Month</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            <TableRow>
                                                <TableCell className="font-medium">Insurance Income</TableCell>
                                                <TableCell>{formatCurrency(timeBasedEarnings.insurance_fees.total)}</TableCell>
                                                <TableCell>{formatCurrency(timeBasedEarnings.insurance_fees.last_week)}</TableCell>
                                                <TableCell>{formatCurrency(timeBasedEarnings.insurance_fees.last_month)}</TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell className="font-medium">Late Payment Fees</TableCell>
                                                <TableCell>{formatCurrency(timeBasedEarnings.late_fees.total)}</TableCell>
                                                <TableCell>{formatCurrency(timeBasedEarnings.late_fees.last_week)}</TableCell>
                                                <TableCell>{formatCurrency(timeBasedEarnings.late_fees.last_month)}</TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell className="font-medium">CCD Charges</TableCell>
                                                <TableCell>{formatCurrency(timeBasedEarnings.ccd_charges.total)}</TableCell>
                                                <TableCell>{formatCurrency(timeBasedEarnings.ccd_charges.last_week)}</TableCell>
                                                <TableCell>{formatCurrency(timeBasedEarnings.ccd_charges.last_month)}</TableCell>
                                            </TableRow>
                                        </TableBody>
                                    </Table>
                                ) : (
                                    <div className="flex items-center justify-center py-12">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500"></div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Earning Breakdown */}
                    <div>
                        <EarningBreakdownChart />
                    </div>
                </div>

                {/* Data Table */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <Tabs
                            value={activeTab}
                            onValueChange={(value) => setActiveTab(value)}
                            className="w-full"
                        >
                            {/* Tab triggers */}
                            <TabsList className="bg-gray-200 p-1 rounded-md flex gap-1 ">
                                <TabsTrigger
                                    value="Total Deposits"
                                    disabled={isLoading}
                                    className="px-3 py-1 text-sm rounded-md data-[state=active]:bg-[#04B4DB] data-[state=active]:text-white"
                                >
                                    Total Deposits
                                </TabsTrigger>

                                <TabsTrigger
                                    value="Insurance Income"
                                    disabled={isLoading}
                                    className="px-3 py-1 text-sm rounded-md data-[state=active]:bg-[#04B4DB] data-[state=active]:text-white"
                                >
                                    Insurance Income
                                </TabsTrigger>

                                <TabsTrigger
                                    value="Late Payment Fees"
                                    disabled={isLoading}
                                    className="px-3 py-1 text-sm rounded-md data-[state=active]:bg-[#04B4DB] data-[state=active]:text-white"
                                >
                                    Late Payment Fees
                                </TabsTrigger>

                                <TabsTrigger
                                    value="CCD Charges"
                                    disabled={isLoading}
                                    className="px-3 py-1 text-sm rounded-md data-[state=active]:bg-[#04B4DB] data-[state=active]:text-white"
                                >
                                    CCD Charges
                                </TabsTrigger>
                            </TabsList>

                            {/* Optional: tab content areas (render the UI for each tab here) */}
                            {/* <div className="mt-4"> */}
                            {/* <TabsContent value="Total Deposits"> */}
                            {/* <!~~ your Total Deposits UI ~~> */}
                            {/* <div>Show total deposits view</div> */}
                            {/* </TabsContent> */}
                            {/*  */}
                            {/* <TabsContent value="Insurance Income"> */}
                            {/* <!~~ your Insurance Income UI ~~> */}
                            {/* <div>Show insurance income view</div> */}
                            {/* </TabsContent> */}
                            {/*  */}
                            {/* <TabsContent value="Late Payment Fees"> */}
                            {/* <!~~ your Late Payment Fees UI ~~> */}
                            {/* <div>Show late fees view</div> */}
                            {/* </TabsContent> */}
                            {/*  */}
                            {/* <TabsContent value="CCD Charges"> */}
                            {/* <!~~ your CCD Charges UI ~~> */}
                            {/* <div>Show CCD charges view</div> */}
                            {/* </TabsContent> */}
                            {/* </div> */}
                        </Tabs>
                        {/* <Button variant="outline" size="sm"> */}
                        {/* <FileText className="mr-2 h-4 w-4" /> */}
                        {/* Export Reports */}
                        {/* </Button> */}
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500"></div>
                            </div>
                        ) : (
                            <>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Amount</TableHead>
                                            <TableHead>Due Date</TableHead>
                                            <TableHead>Days Overdue</TableHead>
                                            <TableHead>Action</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {loanData.map((loan) => (
                                            <TableRow key={loan.loan_id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="h-8 w-8">
                                                            <AvatarImage src={`${MEDIA_BASE_URL}/${loan?.type == "late_fee" ? loan?.borrower?.profile_picture : loan?.type == "ccd_fee" ? loan?.borrower?.profile_picture : loan?.lender?.profile_picture}` || "/placeholder.svg"} />
                                                            <AvatarFallback>
                                                                {loan?.type == "late_fee" ? loan?.borrower?.name : loan?.type == "ccd_fee" ? loan?.borrower?.name : loan.lender?.name
                                                                    .split(" ")
                                                                    .map((n) => n[0])
                                                                    .join("")}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <span className="font-medium">{loan?.type == "late_fee" ? loan?.borrower?.name : loan?.type == "ccd_fee" ? loan?.borrower?.name : loan.lender?.name}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-gray-600">{loan?.type == "late_fee" ? loan?.borrower?.email : loan?.type == "ccd_fee" ? loan?.borrower?.email : loan.lender?.email}</TableCell>
                                                <TableCell>
                                                    <span className={getTypeColor(getTransactionType(loan))}>{getTransactionType(loan)}</span>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={getStatusBadgeVariant(loan.status)}
                                                        className={
                                                            loan.status === "active"
                                                                ? "bg-green-100 text-green-800 hover:bg-green-100"
                                                                : "bg-yellow-100 text-yellow-800 hover:bg-yellow-100"
                                                        }
                                                    >
                                                        {loan.status == "repaid_early" ? "Repaid Early" : loan.status == "repaid_late" ? "Repaid Late" : loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="font-medium">{getTransactionAmount(loan)}</TableCell>
                                                <TableCell className="text-gray-600">{formatDate(loan.due_date)}</TableCell>
                                                <TableCell className="text-gray-600">{loan.days_overdue}</TableCell>
                                                <TableCell>
                                                    <div className="flex gap-1">
                                                        <Button variant="ghost" size="sm" onClick={() => handleViewClick(loan)}>
                                                            <Eye className="h-4 w-4" /> View
                                                        </Button>
                                                        {/* <Button variant="ghost" size="sm" onClick={() => handleDeleteClick(loan)}> */}
                                                        {/* <Trash2 className="h-4 w-4" /> */}
                                                        {/* </Button> */}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>

                                {/* Pagination */}
                                {pagination && (
                                    <div className="mt-4 flex justify-between w-full">
                                        <p className="text-sm text-gray-600 whitespace-nowrap">
                                            Showing {pagination.from} to {pagination.to} of {pagination.total}
                                        </p>
                                        <Pagination className="justify-end">
                                            <PaginationContent>
                                                <PaginationItem>
                                                    <PaginationPrevious
                                                        href="#"
                                                        onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
                                                        className={currentPage <= 1 ? "pointer-events-none opacity-50" : ""}
                                                    />
                                                </PaginationItem>
                                                {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map((page) => (
                                                    <PaginationItem key={page}>
                                                        <PaginationLink
                                                            href="#"
                                                            isActive={page === currentPage}
                                                            onClick={() => setCurrentPage(page)}
                                                        >
                                                            {page}
                                                        </PaginationLink>
                                                    </PaginationItem>
                                                ))}
                                                <PaginationItem>
                                                    <PaginationNext
                                                        href="#"
                                                        onClick={() => currentPage < pagination.last_page && setCurrentPage(currentPage + 1)}
                                                        className={currentPage >= pagination.last_page ? "pointer-events-none opacity-50" : ""}
                                                    />
                                                </PaginationItem>
                                            </PaginationContent>
                                        </Pagination>
                                    </div>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* View Modal */}
                <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Loan Details</DialogTitle>
                            <DialogDescription>View detailed information about the selected loan and transaction.</DialogDescription>
                        </DialogHeader>
                        {selectedLoan && (
                            <div className="space-y-6">
                                {/* Borrower Info */}
                                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                    <Avatar className="h-16 w-16">
                                        <AvatarImage src={selectedLoan?.type == "late_fee" ? selectedLoan?.borrower?.profile_picture : selectedLoan?.type == "ccd_fee" ? selectedLoan?.borrower?.profile_picture : selectedLoan?.lender?.profile_picture || "/placeholder.svg"} />
                                        <AvatarFallback className="text-lg">
                                            {selectedLoan?.type == "late_fee" ? selectedLoan?.borrower?.name : selectedLoan?.type == "ccd_fee" ? selectedLoan?.borrower?.name : selectedLoan.lender.name
                                                .split(" ")
                                                .map((n: string) => n[0])
                                                .join("")}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h3 className="text-lg font-semibold">{selectedLoan?.type == "late_fee" ? selectedLoan?.borrower?.name : selectedLoan?.type == "ccd_fee" ? selectedLoan?.borrower?.name : selectedLoan.lender.name}</h3>
                                        <p className="text-gray-600">{selectedLoan?.type == "late_fee" ? selectedLoan?.borrower?.email : selectedLoan?.type == "ccd_fee" ? selectedLoan?.borrower?.email : selectedLoan.lender.email}</p>
                                    </div>
                                </div>

                                {/* Transaction Details */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Transaction Type</label>
                                            <p className={`font-medium ${getTypeColor(getTransactionType(selectedLoan))}`}>
                                                {getTransactionType(selectedLoan)}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Status</label>
                                            <div className="mt-1">
                                                <Badge
                                                    variant={getStatusBadgeVariant(selectedLoan.status)}
                                                    className={
                                                        selectedLoan.status === "active"
                                                            ? "bg-green-100 text-green-800 hover:bg-green-100"
                                                            : "bg-yellow-100 text-yellow-800 hover:bg-yellow-100"
                                                    }
                                                >
                                                    {selectedLoan.status == "repaid_early" ? "Repaid Early" : selectedLoan.status == "repaid_late" ? "Repaid Late" : selectedLoan.status.charAt(0).toUpperCase() + selectedLoan.status.slice(1)}
                                                </Badge>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Amount</label>
                                            <p className="text-lg font-semibold">{getTransactionAmount(selectedLoan)}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Due Date</label>
                                            <p className="font-medium">{formatDate(selectedLoan.due_date)}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Days Overdue</label>
                                            <p className="text-gray-600">{selectedLoan.days_overdue}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Loan ID</label>
                                            <p className="font-mono text-sm text-gray-600">
                                                LOAN-{selectedLoan.loan_id?.toString().padStart(6, "0")}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Additional Details */}
                                <div className="border-t pt-4">
                                    <h4 className="font-medium mb-3">Additional Information</h4>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span className="text-gray-500">Principal Amount:</span>
                                            <span className="ml-2 font-medium">{formatCurrency(selectedLoan.principal_amount)}</span>
                                        </div>
                                        {selectedLoan.type == "insurance" &&
                                            <div>
                                                <span className="text-gray-500">Insurance Fee:</span>
                                                <span className="ml-2 font-medium">{formatCurrency(selectedLoan.insurance_fee)}</span>
                                            </div>
                                        }
                                        {(selectedLoan.type === "late_fee") &&
                                            <div>
                                                <span className="text-gray-500">Late Fee:</span>
                                                <span className="ml-2 font-medium">{formatCurrency(selectedLoan.late_fee ?? 0)}</span>
                                            </div>
                                        }
                                        {selectedLoan.type === "ccd_fee" &&
                                            <div>
                                                <span className="text-gray-500">CCD Fee:</span>
                                                <span className="ml-2 font-medium">{formatCurrency(selectedLoan.ccd_fee ?? 0)}</span>
                                            </div>
                                        }
                                    </div>
                                </div>
                            </div>
                        )}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setViewModalOpen(false)}>
                                Close
                            </Button>
                            {/* <Button onClick={() => setViewModalOpen(false)}>Edit Details</Button> */}
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Delete Confirmation Modal */}
                <AlertDialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Delete Loan</AlertDialogTitle>
                            <AlertDialogDescription>
                                Are you sure you want to delete this loan? This action cannot be undone.
                                {selectedLoan && (
                                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage src={selectedLoan?.type == "late_fee" ? selectedLoan?.borrower?.profile_picture : selectedLoan?.type == "ccd_fee" ? selectedLoan?.borrower?.profile_picture : selectedLoan.lender.profile_picture || "/placeholder.svg"} />
                                                <AvatarFallback>
                                                    {selectedLoan?.type == "late_fee" ? selectedLoan?.borrower?.name : selectedLoan?.type == "ccd_fee" ? selectedLoan?.borrower?.name : selectedLoan.lender.name
                                                        .split(" ")
                                                        .map((n: string) => n[0])
                                                        .join("")}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium">{selectedLoan?.type == "late_fee" ? selectedLoan?.borrower?.name : selectedLoan?.type == "ccd_fee" ? selectedLoan?.borrower?.name : selectedLoan.lender.name}</p>
                                                <p className="text-sm text-gray-600">
                                                    {getTransactionType(selectedLoan)} - {getTransactionAmount(selectedLoan)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleDeleteConfirm}
                                className="bg-red-600 hover:bg-red-700"
                                disabled={isLoading}
                            >
                                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                Delete Loan
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
    )
}
