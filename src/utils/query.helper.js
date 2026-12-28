// Escape special regex characters to prevent regex injection
const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Build search conditions for configurable fields
const buildSearchFilter = (search, fields = []) => {
  if (!search || !fields.length) {
    return {};
  }

  const escapedSearch = escapeRegex(search);

  return {
    $or: fields.map((field) => ({
      [field]: new RegExp(escapedSearch, "i"),
    })),
  };
};

// Build filter conditions for allowed fields
const buildFilter = (filters = {}, allowedFields = []) => {
  const filter = {};

  for (const field of allowedFields) {
    const value = filters[field];

    if (value !== undefined && value !== null && value !== "") {
      filter[field] = value;
    }
  }

  return filter;
};

// Build pagination values
const buildPagination = (page = 1, limit = 10) => {
  const currentPage = Math.max(1, Number(page) || 1);
  const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));

  return {
    page: currentPage,
    limit: pageLimit,
    skip: (currentPage - 1) * pageLimit,
  };
};

// Build pagination response metadata
const buildPaginationResult = (totalItems, page, limit) => {
  const totalPages = Math.ceil(totalItems / limit);

  return {
    totalItems,
    currentPage: page,
    totalPages,
    limit,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1 && totalPages > 0,
  };
};

module.exports = {
  buildSearchFilter,
  buildFilter,
  buildPagination,
  buildPaginationResult,
};
