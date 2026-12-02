import User from '../models/User.js';
import TeammateRequest from '../models/TeammateRequest.js';

function sanitizePublicStudent(u) {
  return {
    id: u._id.toString(),
    name: u.name,
    course: u.course || '',
    hostel: u.hostel || '',
    avatar: u.profileImage || '',
    bio: u.bio || '',
    interests: u.interests || [],
    technicalSkills: u.technicalSkills || [],
    nonTechnicalSkills: u.nonTechnicalSkills || [],
    preferredCollaborationAreas: u.preferredCollaborationAreas || [],
    preferredRoles: u.preferredRoles || [],
    lookingForTeammates: Boolean(u.lookingForTeammates),
  };
}

// @desc    Discover students looking for teammates (excludes self, never exposes email/registrationId)
// @route   GET /api/teammates/discover
// @access  Private
export const discoverTeammates = async (req, res, next) => {
  try {
    const { search, skill, interest, role } = req.query;
    const filter = {
      _id: { $ne: req.user._id },
      lookingForTeammates: true,
    };

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { bio: { $regex: escaped, $options: 'i' } },
        { course: { $regex: escaped, $options: 'i' } },
      ];
    }

    if (skill && skill.trim()) {
      const escaped = skill.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const skillRegex = { $regex: escaped, $options: 'i' };
      const skillFilter = [
        { technicalSkills: skillRegex },
        { nonTechnicalSkills: skillRegex },
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: skillFilter }];
        delete filter.$or;
      } else {
        filter.$or = skillFilter;
      }
    }

    if (interest && interest.trim()) {
      const escaped = interest.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.interests = { $regex: escaped, $options: 'i' };
    }

    if (role && role.trim()) {
      const escaped = role.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.preferredRoles = { $regex: escaped, $options: 'i' };
    }

    const students = await User.find(filter)
      .select(
        'name course hostel profileImage bio interests technicalSkills nonTechnicalSkills preferredCollaborationAreas preferredRoles lookingForTeammates'
      )
      .sort({ updatedAt: -1 })
      .limit(60)
      .lean();

    res.status(200).json({
      success: true,
      count: students.length,
      students: students.map(sanitizePublicStudent),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a teammate request
// @route   POST /api/teammates/requests
// @access  Private
export const sendTeammateRequest = async (req, res, next) => {
  try {
    const { recipientId, message = '' } = req.body;

    if (!recipientId || typeof recipientId !== 'string') {
      res.status(400);
      throw new Error('Recipient student ID is required.');
    }

    if (recipientId === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot send a teammate request to yourself.');
    }

    const recipient = await User.findById(recipientId).lean();
    if (!recipient) {
      res.status(404);
      throw new Error('Student not found.');
    }

    if (!recipient.lookingForTeammates) {
      res.status(400);
      throw new Error('This student is not currently looking for teammates.');
    }

    const existingPending = await TeammateRequest.findOne({
      sender: req.user._id,
      recipient: recipientId,
      status: 'pending',
    }).lean();

    if (existingPending) {
      res.status(400);
      throw new Error('You already have a pending teammate request to this student.');
    }

    const trimmedMessage = typeof message === 'string' ? message.trim() : '';
    if (trimmedMessage.length > 300) {
      res.status(400);
      throw new Error('Request message cannot exceed 300 characters.');
    }

    const created = await TeammateRequest.create({
      sender: req.user._id,
      recipient: recipientId,
      message: trimmedMessage,
      status: 'pending',
    });

    await created.populate([
      {
        path: 'sender',
        select: 'name course hostel profileImage technicalSkills preferredRoles',
      },
      {
        path: 'recipient',
        select: 'name course hostel profileImage technicalSkills preferredRoles',
      },
    ]);

    res.status(201).json({
      success: true,
      message: 'Teammate request sent!',
      request: {
        id: created._id.toString(),
        message: created.message,
        status: created.status,
        createdAt: created.createdAt,
        sender: sanitizePublicStudent(created.sender),
        recipient: sanitizePublicStudent(created.recipient),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get incoming and outgoing teammate requests for logged-in student
// @route   GET /api/teammates/requests
// @access  Private
export const getMyTeammateRequests = async (req, res, next) => {
  try {
    const [incoming, outgoing] = await Promise.all([
      TeammateRequest.find({ recipient: req.user._id })
        .populate(
          'sender',
          'name course hostel profileImage technicalSkills nonTechnicalSkills preferredRoles interests lookingForTeammates'
        )
        .sort({ createdAt: -1 })
        .lean(),
      TeammateRequest.find({ sender: req.user._id })
        .populate(
          'recipient',
          'name course hostel profileImage technicalSkills nonTechnicalSkills preferredRoles interests lookingForTeammates'
        )
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      incoming: incoming
        .filter((r) => r.sender)
        .map((r) => ({
          id: r._id.toString(),
          message: r.message,
          status: r.status,
          createdAt: r.createdAt,
          sender: sanitizePublicStudent(r.sender),
        })),
      outgoing: outgoing
        .filter((r) => r.recipient)
        .map((r) => ({
          id: r._id.toString(),
          message: r.message,
          status: r.status,
          createdAt: r.createdAt,
          recipient: sanitizePublicStudent(r.recipient),
        })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept or reject an incoming teammate request (recipient only)
// @route   PATCH /api/teammates/requests/:requestId
// @access  Private
export const respondToTeammateRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const { status } = req.body;

    if (!['accepted', 'rejected'].includes(status)) {
      res.status(400);
      throw new Error('Status must be accepted or rejected.');
    }

    const requestDoc = await TeammateRequest.findById(requestId);
    if (!requestDoc) {
      res.status(404);
      throw new Error('Teammate request not found.');
    }

    if (requestDoc.recipient.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Only the recipient can respond to this request.');
    }

    if (requestDoc.status !== 'pending') {
      res.status(400);
      throw new Error(`This request has already been ${requestDoc.status}.`);
    }

    requestDoc.status = status;
    await requestDoc.save();

    res.status(200).json({
      success: true,
      message: `Teammate request ${status}.`,
      request: {
        id: requestDoc._id.toString(),
        status: requestDoc.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel an outgoing pending teammate request (sender only)
// @route   DELETE /api/teammates/requests/:requestId
// @access  Private
export const cancelTeammateRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const requestDoc = await TeammateRequest.findById(requestId);
    if (!requestDoc) {
      res.status(404);
      throw new Error('Teammate request not found.');
    }

    if (requestDoc.sender.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Only the sender can cancel this request.');
    }

    if (requestDoc.status !== 'pending') {
      res.status(400);
      throw new Error('Only pending requests can be cancelled.');
    }

    await requestDoc.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Teammate request cancelled.',
    });
  } catch (error) {
    next(error);
  }
};
