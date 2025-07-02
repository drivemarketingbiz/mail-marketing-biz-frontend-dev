'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BrandRegistrationFormValues } from './schema';

interface BrandRegistrationStatusProps {
  status: string;
  error?: string;
  onCheckStatus: () => void;
  isCheckingStatus: boolean;
  onBack: () => void;
  onResubmit?: (data: BrandRegistrationFormValues) => void;
  isResubmitting?: boolean;
  brandRegistrationData?: BrandRegistrationFormValues;
  onTryAgain?: () => void;
}

export function BrandRegistrationStatus({
  status,
  error,
  onCheckStatus,
  isCheckingStatus,
  onBack,
  onResubmit,
  isResubmitting,
  brandRegistrationData,
  onTryAgain,
}: BrandRegistrationStatusProps) {
  const statusColor =
    status === 'approved'
      ? 'text-green-600'
      : status === 'failed'
      ? 'text-red-600'
      : status === 'pending'
      ? 'text-yellow-600'
      : 'text-muted-foreground';

  const statusTitle = status === 'failed' ? 'Brand Registration Failed' : 'Brand Registration In Progress';

  // Helper function to display guidance based on specific error messages
  const getErrorGuidance = (error: string) => {
    if (error.includes('legal company name does not match with US EIN')) {
      return (
        <div className="mt-2 text-sm text-gray-700 bg-blue-50 border border-blue-200 rounded-md p-4 max-w-md mx-auto">
          <p className="font-medium mb-1">How to fix this:</p>
          <ol className="list-decimal pl-4 space-y-1">
            <li>Click "Customer Profile" in the left sidebar to update your EIN number</li>
            <li>Ensure the legal company name exactly matches the name registered with your EIN</li>
            <li>Double-check for any typos, spacing issues, or abbreviations</li>
            <li>Verify your EIN is correct and matches your legal business documentation</li>
          </ol>
        </div>
      );
    } else if (error.includes('tax ID') || error.includes('EIN')) {
      return (
        <div className="mt-2 text-sm text-gray-700 bg-blue-50 border border-blue-200 rounded-md p-4 max-w-md mx-auto">
          <p className="font-medium mb-1">How to fix this:</p>
          <ol className="list-decimal pl-4 space-y-1">
            <li>Click "Try Again" below to return to the brand registration form</li>
            <li>Verify your Tax ID/EIN is correct and matches your IRS documentation</li>
            <li>Ensure you've entered the full 9-digit number with dashes</li>
          </ol>
        </div>
      );
    }

    return (
      <div className="mt-2 text-sm text-gray-700 bg-blue-50 border border-blue-200 rounded-md p-4 max-w-md mx-auto">
        <p className="font-medium mb-1">What to do next:</p>
        <ol className="list-decimal pl-4 space-y-1">
          <li>Review and correct any information mentioned in the error message</li>
          <li>Make sure all details match your official business documentation</li>
        </ol>
      </div>
    );
  };

  return (
    <Card className="p-6">
      <div className="text-center space-y-4">
        <h3 className="text-xl font-semibold">{statusTitle}</h3>
        <div className="flex flex-col items-center justify-center space-y-4 py-4">
          <div className={`text-lg font-medium ${statusColor} capitalize flex items-center gap-2`}>
            {status === 'pending' && (
              <svg
                className="animate-spin h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            )}
            {status === 'approved' && (
              <svg
                className="h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
            {status === 'failed' && (
              <svg
                className="h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
            Status: {status}
          </div>
          {status === 'failed' && error && (
            <>
              <div className="bg-red-50 border border-red-200 rounded-md p-4 max-w-md">
                <p className="text-red-600 text-sm font-medium">
                  <span className="font-bold">Brand Registration Feedback:</span> {error}
                </p>
              </div>
              {getErrorGuidance(error)}
            </>
          )}
          {status === 'pending' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 max-w-md mx-auto">
              <p className="text-yellow-700 text-sm">
                Your brand registration is being processed. This takes 1-3 business days. Once approved, you
                will be able to proceed to campaign registration.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-center space-x-4 pt-2">
          {status === 'pending' && (
            <Button
              variant="outline"
              onClick={onCheckStatus}
              disabled={isCheckingStatus}
              className="min-w-[150px]"
            >
              {isCheckingStatus ? 'Checking...' : 'Check Status'}
            </Button>
          )}

          {status === 'failed' && (
            <>
              {brandRegistrationData &&
              typeof brandRegistrationData === 'object' &&
              brandRegistrationData.companyType ? (
                <Button
                  variant="default"
                  onClick={() => onResubmit && onResubmit(brandRegistrationData)}
                  className="min-w-[150px]"
                  disabled={isResubmitting}
                >
                  {isResubmitting ? 'Submitting...' : 'Resubmit'}
                </Button>
              ) : (
                <Button variant="default" onClick={onTryAgain} className="min-w-[150px]">
                  Try Again
                </Button>
              )}
            </>
          )}

          <Button variant="outline" onClick={onBack} className="min-w-[100px]">
            Back
          </Button>
        </div>
      </div>
    </Card>
  );
}
