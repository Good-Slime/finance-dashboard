import userService from '../services/userService.js';
import {sendSuccess } from '../utils/response.js';

const userController= {
  async getAllUsers(req,res,next) {
    try {
      const {page= 1,limit= 10,role,status,search }= req.query;
      const result= await userService.getAllUsers({
        page:  parseInt(page,10),
        limit: parseInt(limit,10),
        role,
        status,
        search,
      });

      return sendSuccess(res,{
        message:'Users retrieved successfully',
        data:result.users,
        meta:{
          total:result.total,
          page: result.page,
          limit:result.limit,
          pages:result.pages,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  async getUserById(req,res,next) {
    try {
      const user= await userService.getUserById(req.params.id);
      return sendSuccess(res,{data:{user} });
    } catch (err) {
      next(err);
    }
  },

  async createUser(req,res,next) {
    try {
      const {name,email,password,role,status }= req.body;
      const user= await userService.createUser(
        {name, email, password, role , status },
        req.user
      );
      return sendSuccess(res,{
        statusCode:201,
        message:'User created successfully',
        data:{user },
      });
    } catch (err) {
      next(err);
    }
  },

  async updateUser(req,res,next) {
    try {
      const user= await userService.updateUser(
        req.params.id,
        req.body,
        req.user._id
      );
      return sendSuccess(res,{
        message:'User updated successfully',
        data:{user },
      });
    } catch (err){
      next(err);
    }
  },

  async deleteUser(req,res,next){
    try {
      const result= await userService.deleteUser(req.params.id,req.user._id);
      return sendSuccess(res,{message:result.message });
    } catch (err){
      next(err);
    }
  },

  async changeUserStatus(req,res,next) {
    try {
      const {status}= req.body;
      const user= await userService.changeUserStatus(
        req.params.id,
        status,
        req.user._id
      );
      return sendSuccess(res,{
        message:`User status updated to '${status}'`,
        data:{user},
      });
    } catch (err){
      next(err);
    }
  },
};

export default userController;
