const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};

const success = (body, statusCode = 200) => ({
  statusCode,
  headers,
  body: JSON.stringify(body),
});

const error = (message, statusCode = 500) => ({
  statusCode,
  headers,
  body: JSON.stringify({ error: message }),
});

module.exports = { success, error };
