// hooks/useApiErrorHandler.ts
import { UseFormSetError } from "react-hook-form";

export const useApiErrorHandler = () => {
  const handleApiError = (
    error: any,
    setError: UseFormSetError<any>,
    defaultMessage = "An error occurred"
  ) => {
    console.error("API Error:", error);

    if (error.response?.data) {
      const errorData = error.response.data;

      // Handle different error formats
      if (typeof errorData === "object") {
        Object.keys(errorData).forEach((field) => {
          const errorMessage = Array.isArray(errorData[field])
            ? errorData[field][0]
            : errorData[field];

          setError(field, {
            type: "manual",
            message: errorMessage,
          });
        });
        return;
      }

      if (typeof errorData === "string") {
        // Set a general error
        setError("root", {
          type: "manual",
          message: errorData,
        });
        return;
      }
    }

    // Fallback error
    setError("root", {
      type: "manual",
      message: defaultMessage,
    });
  };

  return { handleApiError };
};
