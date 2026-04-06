import User from '../models/User.js';

const userRepository ={
  async create(data){
    return User.create(data);
  },

  async findById(id){
    return User.findById(id);
  },

  async findByIdWithPassword(id){
    return User.findById(id).select('+password');
  },

  async findByEmail(email){
    return User.findOne({email });
  },

  async findByEmailWithPassword(email){
    return User.findOne({email }).select('+password');
  },

  async findAll({page = 1, limit = 10, role, status, search } ={}){
    const filter ={};
    if (role)   filter.role =role;
    if (status) filter.status = status;
    if (search){
      filter.$or = [
       {name: {$regex: search, $options: 'i' } },
       {email:{$regex: search, $options: 'i' } },
      ];
    }

    const skip=(page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(filter).sort({createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    return{users, total, page, limit, pages: Math.ceil(total / limit) };
  },

  async updateById(id, data){
    return User.findByIdAndUpdate(id, data,{new: true, runValidators: true });
  },

  async deleteById(id){
    return User.findByIdAndDelete(id);
  },

  async existsByEmail(email){
    return User.exists({email });
  },
};

export default userRepository;
