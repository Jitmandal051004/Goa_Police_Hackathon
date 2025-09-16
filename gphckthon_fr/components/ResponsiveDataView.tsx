"use client"
import * as React from "react"
import { CleanGroupedDataTable, CleanGroupedDataCards } from "./index"
import { JobRecord2 } from "@/lib/constant"

interface FetchError {
    message: string;
    status?: number;
    code?: string;
}

interface DataState {
    data: JobRecord2[];
    loading: boolean;
    error: FetchError | null;
    lastFetchTime: number | null;
}

// Safe localStorage access
const getStorageItem = (key: string, fallback: string = '-1'): string => {
    if (typeof window === 'undefined') return fallback;
    try {
        return localStorage.getItem(key) || fallback;
    } catch {
        console.warn(`Failed to access localStorage for key: ${key}`);
        return fallback;
    }
};

// Validate API response
const validateJobRecords = (data: unknown): data is JobRecord2[] => {
    return Array.isArray(data) && (
        data.length === 0 || 
        (typeof data[0] === 'object' && data[0] !== null)
    );
};

export function CleanResponsiveDataView() {
    const [state, setState] = React.useState<DataState>({
        data: [],
        loading: true,
        error: null,
        lastFetchTime: null,
    });

    const abortControllerRef = React.useRef<AbortController | null>(null);

    const fetchData = React.useCallback(async (retryCount = 0): Promise<void> => {
        // Cancel previous request if still pending
        if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        }

        // Create new abort controller
        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        setState(prev => ({
        ...prev,
        loading: true,
        error: retryCount === 0 ? null : prev.error // Keep error on retry for UX
        }));

        try {
        const headers = {
            'Content-Type': 'application/json',
            'DID': getStorageItem('DID'),
            'Email': getStorageItem('Email'),
        };

        const response = await fetch('/api/external/jobdetails', {
            method: 'GET',
            headers,
            signal,
        });

        // Check if request was aborted
        if (signal.aborted) {
            return;
        }

        if (!response.ok) {
            const errorMessage = `HTTP ${response.status}: ${response.statusText}`;
            let detailedError = errorMessage;
            
            try {
            const errorBody = await response.text();
            if (errorBody) {
                detailedError = `${errorMessage} - ${errorBody}`;
            }
            } catch {
            // If we can't read the error body, just use the status
            }

            throw new Error(detailedError);
        }

        const responseData = await response.json();
        
        if (!validateJobRecords(responseData)) {
            throw new Error('Invalid data format received from API');
        }

        console.log("Fetched job records:", responseData);

        setState({
            data: responseData,
            loading: false,
            error: null,
            lastFetchTime: Date.now(),
        });

        } catch (error) {
        // Don't set error state if request was aborted
        if (signal.aborted) {
            return;
        }

        console.error('Error fetching job records:', error);

        let errorDetails: FetchError;

        if (error instanceof Error) {
            if (error.name === 'AbortError') {
            return; // Request was cancelled, don't update state
            }
            
            if (error.message.includes('Failed to fetch')) {
            errorDetails = {
                message: 'Network error. Please check your connection and try again.',
                code: 'NETWORK_ERROR'
            };
            } else if (error.message.includes('HTTP')) {
            const statusMatch = error.message.match(/HTTP (\d+)/);
            const status = statusMatch ? parseInt(statusMatch[1]) : undefined;
            
            errorDetails = {
                message: status === 401 || status === 403 
                ? 'Authentication failed. Please log in again.'
                : status === 404
                ? 'Job records service not found.'
                : status && status >= 500
                ? 'Server error. Please try again later.'
                : error.message,
                status,
                code: 'HTTP_ERROR'
            };
            } else {
            errorDetails = {
                message: error.message,
                code: 'UNKNOWN_ERROR'
            };
            }
        } else {
            errorDetails = {
            message: 'An unexpected error occurred while fetching job records.',
            code: 'UNKNOWN_ERROR'
            };
        }

        setState(prev => ({
            ...prev,
            loading: false,
            error: errorDetails,
        }));
        }
    }, []);

    const handleRetry = React.useCallback(() => {
        fetchData();
    }, [fetchData]);

    React.useEffect(() => {
        fetchData();

        // Cleanup function to abort ongoing requests
        return () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        };
    }, [fetchData]);

    // Loading state
    if (state.loading && !state.error) {
        return (
        <div className="w-full flex flex-col justify-center items-center py-12" role="status" aria-live="polite">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
            <span className="text-gray-600 text-lg">Loading job records...</span>
        </div>
        );
    }

    // Error state with retry option
    if (state.error && state.data.length === 0) {
        return (
        <div className="w-full flex flex-col justify-center items-center py-12 px-4" role="alert">
            <div className="max-w-md text-center">
            <div className="text-red-500 text-lg mb-2">Failed to load job records</div>
            <p className="text-gray-600 text-sm mb-4">{state.error.message}</p>
            <button
                onClick={handleRetry}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                disabled={state.loading}
            >
                {state.loading ? 'Retrying...' : 'Try Again'}
            </button>
            </div>
        </div>
        );
    }

    // Success state (with potential error overlay for retry scenarios)
    return (
        <div className="w-full">
        {/* Error banner for retry scenarios where we have cached data */}
        {state.error && state.data.length > 0 && (
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
            <div className="flex justify-between items-start">
                <div className="flex">
                <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                </div>
                <div className="ml-3">
                    <p className="text-sm text-yellow-700">
                    Unable to refresh data: {state.error.message}
                    </p>
                </div>
                </div>
                <button
                onClick={handleRetry}
                className="text-yellow-700 hover:text-yellow-800 text-sm underline"
                disabled={state.loading}
                >
                Retry
                </button>
            </div>
            </div>
        )}

        {/* Mobile: Cards - Hidden on md and up */}
        <div className="block md:hidden">
            <CleanGroupedDataCards data={state.data} />
        </div>

        {/* Desktop: Table - Hidden below md */}
        <div className="hidden md:block">
            <CleanGroupedDataTable data={state.data} />
        </div>

        {/* Empty state */}
        {state.data.length === 0 && !state.loading && !state.error && (
            <div className="w-full flex flex-col justify-center items-center py-12">
            <div className="text-gray-400 text-lg mb-2">No job records found</div>
            <button
                onClick={handleRetry}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                aria-label="Refresh job records"
            >
                Refresh
            </button>
            </div>
        )}
        </div>
    );
}