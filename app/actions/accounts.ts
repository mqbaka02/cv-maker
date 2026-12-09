import {fetchMutation} from "convex/nextjs";
import { api } from "@/convex/_generated/api";

const createUser= async (username: string, password: string, email: string, firstname?: string, lastname?: string)=> {
    const result= await fetchMutation(api.users.createUser, {
        username,
        lastname,
        firstname,
        email,
        password,
    });

    return result;
};