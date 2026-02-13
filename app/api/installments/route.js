import { NextResponse } from "next/server";
import axios from "axios";

export const dynamic = 'force-dynamic';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const raw_doc = searchParams.get("doc_number");
        const raw_type = searchParams.get("doc_type");

        if (!raw_doc) {
            return NextResponse.json({ error: "Document number is required" }, { status: 400 });
        }

        const doc_number = String(raw_doc).trim();
        const doc_type = raw_type ? String(raw_type).trim() : "Plot Booking"; // Default to Plot Booking if not provided

        const externalUrl = `http://167.86.123.92:1030/api/method/realestate_account.api.installments.get_installment_data?doc_type=${encodeURIComponent(doc_type)}&doc_number=${encodeURIComponent(doc_number)}`;

        console.log(`[Proxy] Step 1: Trying get_installment_data for: "${doc_number}"`);

        try {
            const res = await axios.get(externalUrl, {
                headers: {
                    "X-API-Key": "95dc961b47c57b2",
                    "X-API-Secret": "3cb6ee87b0673bd"
                },
                timeout: 5000 // Add a timeout to prevent hanging
            });
            return NextResponse.json(res.data);
        } catch (dataError) {
            console.warn(`[Proxy] Step 1 failed for "${doc_number}": ${dataError.message}`);

            // Only try fallback on 404 or if explicitly prompted
            if (dataError.response?.status === 404 || dataError.message.includes('404')) {
                console.log(`[Proxy] Step 2: Trying fallback get_installment_summary`);
                const summaryUrl = `http://167.86.123.92:1030/api/method/realestate_account.api.installments.get_installment_summary?doc_number=${encodeURIComponent(doc_number)}`;

                try {
                    const summaryRes = await axios.get(summaryUrl, {
                        headers: {
                            "X-API-Key": "95dc961b47c57b2",
                            "X-API-Secret": "3cb6ee87b0673bd"
                        },
                        timeout: 5000
                    });
                    return NextResponse.json(summaryRes.data);
                } catch (summaryError) {
                    console.error(`[Proxy] Fallback also failed: ${summaryError.message}`);
                    // Return the more descriptive error of the two
                    const finalErr = summaryError.response?.data || dataError.response?.data || { message: "Both data and summary endpoints failed" };
                    return NextResponse.json(finalErr, { status: summaryError.response?.status || 500 });
                }
            }

            // For other errors (like 417), return the detailed server response
            console.error(`[Proxy] API Request Failed with status ${dataError.response?.status}:`, dataError.response?.data);
            return NextResponse.json(
                dataError.response?.data || { error: dataError.message },
                { status: dataError.response?.status || 500 }
            );
        }

    } catch (error) {
        console.error("Installment Proxy Critical Error:", error.message);
        if (error.response) {
            return NextResponse.json(error.response.data, { status: error.response.status });
        }
        return NextResponse.json({
            error: "Internal Server Error",
            details: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        }, { status: 500 });
    }
}
