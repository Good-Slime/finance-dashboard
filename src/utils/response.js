
export const sendSuccess = (res, { statusCode = 200, message = 'Success', data = undefined, meta = undefined } = {}) => {
  const body = { status: 'success', message };
  if (data  !== undefined) body.data  = data;
  if (meta  !== undefined) body.meta  = meta;
  return res.status(statusCode).json(body);
};

export const sendError = (res,{statusCode= 500,message ='An error occurred' } = {}) => {
  return res.status(statusCode).json({ status: 'error', message });
};
