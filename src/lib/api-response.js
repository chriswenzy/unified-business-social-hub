import { NextResponse } from 'next/server.js';

/**
 * Standard API Response Utilities for Next.js Route Handlers.
 * Enforces consistent JSON envelope across the entire platform.
 */

export function successResponse(data = null, message = 'Success', statusCode = 200) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
      error: null,
      timestamp: new Date().toISOString(),
    },
    { status: statusCode }
  );
}

export function paginatedResponse(data = [], pagination = {}, message = 'Success', statusCode = 200) {
  const { page = 1, limit = 20, total = 0 } = pagination;
  const totalPages = Math.ceil(total / limit) || 1;

  return NextResponse.json(
    {
      success: true,
      message,
      data,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: Number(total),
        totalPages,
        hasNextPage: Number(page) < totalPages,
        hasPrevPage: Number(page) > 1,
      },
      error: null,
      timestamp: new Date().toISOString(),
    },
    { status: statusCode }
  );
}

export function errorResponse(message = 'An unexpected error occurred', statusCode = 500, errorCode = 'INTERNAL_ERROR', details = null) {
  return NextResponse.json(
    {
      success: false,
      message,
      data: null,
      error: {
        code: errorCode,
        message,
        details,
      },
      timestamp: new Date().toISOString(),
    },
    { status: statusCode }
  );
}

export function unauthorizedResponse(message = 'Authentication required') {
  return errorResponse(message, 401, 'UNAUTHORIZED');
}

export function forbiddenResponse(message = 'Access forbidden for this workspace/resource') {
  return errorResponse(message, 403, 'FORBIDDEN');
}

export function notFoundResponse(message = 'Resource not found') {
  return errorResponse(message, 404, 'NOT_FOUND');
}

export function validationErrorResponse(details = null, message = 'Validation failed') {
  return errorResponse(message, 422, 'VALIDATION_ERROR', details);
}
