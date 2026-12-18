const data = require( "../data/service-usage.json" );

function showFullData( req, res ) {
    return res.status(200).json({status: "Ok", message: "Data retrived successfully", result: data})
}

function isValidDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const parsed = new Date(value);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function filterData(req, res) {
    const { date, startDate, endDate, search } = req.query;

    if (search !== undefined && typeof search !== "string") {
        return res.status(400).json({ status: "Error", message: "search must be a string" });
    }
    const searchText = (search || "").trim().toLowerCase();
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

    for (const name of ["page", "limit"]) {
        const value = req.query[name];
        if (value !== undefined && (typeof value !== "string" || !/^[1-9]\d*$/.test(value))) {
            return res.status(400).json({ status: "Error", message: `${name} must be a positive integer` });
        }
    }
    if (!Number.isSafeInteger(page) || !Number.isSafeInteger(limit) || limit > 100) {
        return res.status(400).json({ status: "Error", message: "page and limit must be safe integers, and limit must not exceed 100" });
    }

    for (const [name, value] of Object.entries({ date, startDate, endDate })) {
        if (value !== undefined && !isValidDate(value)) {
            return res.status(400).json({ status: "Error", message: `${name} must be a valid date in YYYY-MM-DD format` });
        }
    }

    if (date !== undefined && (startDate !== undefined || endDate !== undefined)) {
        return res.status(400).json({ status: "Error", message: "Use date or startDate/endDate, not both" });
    }

    if (startDate && endDate && startDate > endDate) {
        return res.status(400).json({ status: "Error", message: "startDate must be on or before endDate" });
    }

    const result = data.filter(item => {
        return (!date || item.date === date)
            && (!startDate || item.date >= startDate)
            && (!endDate || item.date <= endDate)
            && (!searchText || item.service.toLowerCase().includes(searchText)
                || item.region.toLowerCase().includes(searchText));
    });

    const total = result.length;
    const offset = (page - 1) * limit;
    return res.status(200).json({
        status: "Ok",
        message: "Data filtered successfully",
        result: result.slice(offset, offset + limit),
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
    });
}

module.exports = { showFullData, filterData };
