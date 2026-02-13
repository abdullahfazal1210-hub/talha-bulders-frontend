import { NextResponse } from "next/server";
import axios from "axios";

export const dynamic = 'force-dynamic';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const cnic = searchParams.get("cnic");

        if (!cnic) {
            return NextResponse.json({ error: "CNIC is required" }, { status: 400 });
        }

        const res = await axios.get(`http://167.86.123.92:1030/api/method/realestate_account.api.customers.get_booking_data?cnic=${cnic}`, {
            headers: {
                "X-API-Key": "95dc961b47c57b2",
                "X-API-Secret": "3cb6ee87b0673bd"
            }
        });

        console.log(`External API Response for CNIC ${cnic}:`, JSON.stringify(res.data, null, 2));
        return NextResponse.json(res.data);

    } catch (error) {
        console.error("Booking Summary Proxy Error:", error.message);
        if (error.response) {
            return NextResponse.json(error.response.data, { status: error.response.status });
        }
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
