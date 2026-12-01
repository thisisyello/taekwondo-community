import { getSupabase } from "../lib/supabase";
import type { User as AuthUser } from "@supabase/supabase-js";
import type { CurrentUser, ProfileFormData } from "../types/user";
import { getProfileErrors } from "../utils/authValidation";

export async function loadCurrentUser(user: AuthUser): Promise<CurrentUser> {
    const client = getSupabase();
    const [profileResult, detailsResult] = await Promise.all([
        client.from("profiles").select("id,nickname,role,profile_image_url,created_at,updated_at").eq("id", user.id).single(),
        client.from("account_details").select("name,birth_date,phone_number").eq("user_id", user.id).single(),
    ]);
    if (profileResult.error || detailsResult.error || !user.email) {
        throw new Error("회원 정보를 불러오지 못했습니다. 연결 상태와 회원 테이블 설정을 확인해주세요.");
    }
    const profile = profileResult.data;
    const details = detailsResult.data;
    return {
        id: user.id,
        email: user.email,
        nickname: profile.nickname,
        role: profile.role === "admin" ? "admin" : "member",
        profileImageUrl: profile.profile_image_url ?? undefined,
        name: details.name,
        birthDate: details.birth_date,
        phoneNumber: details.phone_number,
        createdAt: profile.created_at,
        updatedAt: profile.updated_at,
    };
}

export async function updateMemberProfile(expectedUserId: string, form: ProfileFormData) {
    const errors = getProfileErrors(form);
    const firstError = Object.values(errors).find(Boolean);
    if (firstError) throw new Error(firstError);
    const { data, error } = await getSupabase().rpc("update_member_profile", {
        p_expected_user_id: expectedUserId,
        p_nickname: form.nickname.trim(),
        p_name: form.name.trim(),
        p_phone_number: form.phoneNumber.trim(),
    }).single<{ id: string; nickname: string; name: string; phone_number: string; updated_at: string }>();
    if (error) {
        if (error.code === "23505") throw new Error("이미 사용 중인 공용 닉네임입니다. 다른 닉네임을 입력해주세요.");
        if (["42501", "PGRST301", "PGRST302"].includes(error.code)) throw new Error("로그인이 만료되었거나 계정이 변경되었습니다. 다시 로그인해주세요.");
        if (error.code === "22023" || error.code === "23514") throw new Error("입력한 회원정보를 확인해주세요.");
        if (error.code === "P0002") throw new Error("회원 정보를 찾지 못했습니다. 다시 로그인해주세요.");
        if (error.code === "PGRST202" || error.code === "42883") throw new Error("회원정보 수정 설정이 완료되지 않았습니다. 관리자에게 문의해주세요.");
        throw new Error("회원정보를 저장하지 못했습니다. 연결 상태를 확인하고 다시 시도해주세요.");
    }
    if (!data || data.id !== expectedUserId || typeof data.nickname !== "string" || typeof data.name !== "string" ||
        typeof data.phone_number !== "string" || typeof data.updated_at !== "string") {
        throw new Error("저장 결과를 확인하지 못했습니다. 내정보에서 확인해주세요.");
    }
    return { id: data.id, nickname: data.nickname, name: data.name, phoneNumber: data.phone_number, updatedAt: data.updated_at };
}
