
// Simple 1x1 Gray Pixel for usage as placeholder
const placeholderBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

export const staticPropertyData = [
    {
        _id: "1",
        title: "Seaside Serenity Villa",
        description: "A stunning 4-bedroom villa located on the coast, offering breathtaking sea views and modern amenities.",
        buy_price: 125000000,
        rent_price_3_months: 500000,
        rent_price_6_months: 900000,
        rent_price_annual: 1600000,
        type: "Villa",
        no_of_bathroom: 5,
        no_of_bedroom: 4,
        location: "DHA Defence, Karachi",
        size: 500, // sq yards
        availabilityStatus: "Available",
        images: [
            { name: "view1.png", data: placeholderBase64 },
            { name: "view2.png", data: placeholderBase64 },
            { name: "view3.png", data: placeholderBase64 }
        ]
    },
    {
        _id: "2",
        title: "Metropolitan City Apartment",
        description: "Luxurious 3-bedroom apartment in the heart of the city, close to shopping malls and business districts.",
        buy_price: 35000000,
        rent_price_3_months: 150000,
        rent_price_6_months: 280000,
        rent_price_annual: 500000,
        type: "Apartment",
        no_of_bathroom: 3,
        no_of_bedroom: 3,
        location: "Clifton, Karachi",
        size: 200, // sq yards
        availabilityStatus: "Available",
        images: [
            { name: "apt1.png", data: placeholderBase64 },
            { name: "apt2.png", data: placeholderBase64 }
        ]
    },
    {
        _id: "3",
        title: "Rustic Countryside Estate",
        description: "Expansive estate with large gardens, perfect for a peaceful retreat away from the city noise.",
        buy_price: 85000000,
        rent_price_3_months: 300000,
        rent_price_6_months: 550000,
        rent_price_annual: 1000000,
        type: "House",
        no_of_bathroom: 6,
        no_of_bedroom: 6,
        location: "Bahria Town, Islamabad",
        size: 1000, // sq yards
        availabilityStatus: "Available",
        images: [
            { name: "estate1.png", data: placeholderBase64 },
            { name: "estate2.png", data: placeholderBase64 },
            { name: "estate3.png", data: placeholderBase64 },
            { name: "estate4.png", data: placeholderBase64 }
        ]
    }
];
