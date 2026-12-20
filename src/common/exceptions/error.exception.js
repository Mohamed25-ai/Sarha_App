export const GLOBAL_APP_ERROR = ({
  message = "Internal server error",
  options = { cause: { status: 500 } },
} = {}) => {
  throw new Error(message, options);
};

export const conflictException = ({ message = "Conflict Error", extra={} }={}) => {
  GLOBAL_APP_ERROR({
    message,
    options: {
      cause: { status: 409, ...extra },
    },
  });
};
export const notFoundException = ({ message = "Not Found Error", extra={} }) => {
  GLOBAL_APP_ERROR({
    message,
    options: {
      cause: { status: 404, ...extra },
    },
  });
};
export const badRequestException = ({
  message = "Bad Request Error",
  extra,
}) => {
  GLOBAL_APP_ERROR({
    message,
    options: {
      cause: { status: 400, ...extra },
    },
  });
};
export const unauthorizedException = ({
  message = "Unauthorized",
  extra,
} = {}) => {
  GLOBAL_APP_ERROR({
    message,
    options: {
      cause: { ...extra, status: 401 },
    },
  });
};

export const forbiddenException = ({ message = "Forbidden", extra } = {}) => {
  GLOBAL_APP_ERROR({
    message,
    options: {
      cause: { ...extra, status: 403 },
    },
  });
};

export const unprocessableEntityException = ({
  message = "Unprocessable Entity",
  extra,
} = {}) => {
  GLOBAL_APP_ERROR({
    message,
    options: {
      cause: { ...extra, status: 422 },
    },
  });
};

export const internalServerErrorException = ({
  message = "Internal Server Error",
  extra,
} = {}) => {
  GLOBAL_APP_ERROR({
    message,
    options: {
      cause: { ...extra, status: 500 },
    },
  });
};

export const tooManyRequestsException = ({
  message = "Too Many Requests",
  extra,
} = {}) => {
  GLOBAL_APP_ERROR({
    message,
    options: {
      cause: { ...extra, status: 429 },
    },
  });
};

export const serviceUnavailableException = ({
  message = "Service Unavailable",
  extra,
} = {}) => {
  GLOBAL_APP_ERROR({
    message,
    options: {
      cause: { ...extra, status: 503 },
    },
  });
};
