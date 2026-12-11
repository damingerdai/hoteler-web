export type RoomGroupType = 'FLOOR' | 'ZONE';

export interface RoomGroup {
    id: string;
    type: RoomGroupType;
    code: string;
    name: string;
    sortOrder: number;
    active: boolean;
}

export type RoomGroups = RoomGroup[];

export interface RoomGroupRow extends RoomGroup {
    createDt: Date;
    createUser: string;
    updateDt: Date;
    updateUser: string;
    deletedAt: Date;
}

export interface RoomGroupWithCountRow extends RoomGroupRow {
    roomCount: number;
}

export type RoomGroupWithCountRows = RoomGroupWithCountRow[];

export interface CreateRoomGroupItem {
    type: RoomGroupType;
    code: string;
    name: string;
    sortOrder: number;
}

export interface UpdateRoomGroupItem {
    groupId: string;
    name: string;
    sortOrder: number;
    active: boolean;
}
