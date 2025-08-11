"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { usePlatformEarningStore } from "@/stores/usePlatformEarningStore"
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"

const COLORS = {
    insurance_fees: "#10b981",
    late_fees: "#f59e0b",
    ccd_charges: "#3b82f6",
}

export function EarningBreakdownChart() {
    const { platformEarnings } = usePlatformEarningStore()

    if (!platformEarnings) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Earning Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center h-48">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                </CardContent>
            </Card>
        )
    }

    const chartData = [
        {
            name: "Insurance Fees",
            value: Number(platformEarnings.breakdown.insurance_fees),
            fill: COLORS.insurance_fees,
            key: "insurance_fees",
        },
        {
            name: "Late Fees",
            value: Number(platformEarnings.breakdown.late_fees),
            fill: COLORS.late_fees,
            key: "late_fees",
        },
        {
            name: "CCD Charges",
            value: Number(platformEarnings.breakdown.ccd_charges),
            fill: COLORS.ccd_charges,
            key: "ccd_charges",
        },
    ]

    const total = chartData.reduce((sum, item) => sum + item.value, 0)

    const getPercentage = (value: number) => {
        return total > 0 ? ((value / total) * 100).toFixed(1) : "0"
    }

    return (
        <Card>
            <CardHeader className="">
                <CardTitle>Earning Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col items-center">
                    {/* Chart */}
                    <div className="relative w-full h-[160px] flex items-center justify-center">
                        <ChartContainer
                            config={{
                                insurance_fees: { label: "Insurance Fees", color: COLORS.insurance_fees },
                                late_fees: { label: "Late Fees", color: COLORS.late_fees },
                                ccd_charges: { label: "CCD Charges", color: COLORS.ccd_charges },
                            }}
                            className="w-full h-full"
                        >
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={50}
                                        outerRadius={80}
                                        paddingAngle={2}
                                        dataKey="value"
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                    </Pie>
                                    <ChartTooltip content={<ChartTooltipContent />} />
                                </PieChart>
                            </ResponsiveContainer>
                        </ChartContainer>

                        {/* Total in center */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="text-center">
                                <div className="text-2xl font-bold">${total.toFixed(2)}</div>
                                <div className="text-sm text-gray-500">Total</div>
                            </div>
                        </div>
                    </div>

                    {/* Legend */}
                    <div className=" w-full space-y-1">
                        {chartData.map((item) => (
                            <div key={item.key} className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <div
                                        className="h-3 w-3 rounded-full"
                                        style={{ backgroundColor: item.fill }}
                                    ></div>
                                    <span>{item.name}</span>
                                </div>
                                <span className="font-medium">{getPercentage(item.value)}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
