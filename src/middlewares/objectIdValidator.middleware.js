import { isValidObjectId } from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

function validateObjectId(req, res, next) {
    const { id, playlistId, videoId, commentId, tweetId, userId, orderId, subscriberId, channelId } = req.params;

    if (!isValidObjectId(id || videoId || playlistId || commentId || tweetId || userId || orderId || subscriberId || channelId)) {
        throw new ApiError(400, "Invalid Id Format");
    }

    next();
}

export { validateObjectId }