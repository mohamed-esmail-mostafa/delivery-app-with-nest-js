
export interface PaginationOptions {
    page?: number | string;
    limit?: number | string;
    maxLimit?: number;
}

export interface PaginationMeta {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    has_next_page: boolean;
    has_previous_page: boolean;
}

export interface PaginatedResult<T> {
    data: T[];
    meta: PaginationMeta;
}

export async function paginate<T>(
    options: PaginationOptions,
    findMany: (params: { skip: number; take: number }) => Promise<T[]>,
    count: () => Promise<number>,
): Promise<PaginatedResult<T>> {

    const pageNumber = Number(options.page) || 1;
    const limitNumber = Number(options.limit) || 10;

    const page = Math.max(1, Math.floor(pageNumber));
    const limit = Math.min(
        Math.max(1, Math.floor(limitNumber)),
        options.maxLimit ?? 100,
    );

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
        findMany({ skip, take: limit }),
        count(),
    ]);

    const lastPage = Math.max(1, Math.ceil(total / limit));

    return {
        data,
        meta: {
            total,
            per_page: limit,
            current_page: page,
            last_page: lastPage,
            from: total > 0 ? skip + 1 : null,
            to: total > 0 ? skip + data.length : null,
            has_next_page: page < lastPage,
            has_previous_page: page > 1,
        },
    };
}
