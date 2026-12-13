import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import {
    CreateRoomGroupItem,
    UpdateRoomGroupItem,
} from '../../models/room-groups';
import { Observable } from 'rxjs';
import { DataResponse, IResponse } from '../../models';

@Service()
export class RoomGroupData {
    private api = inject(HttpClient);

    public update(
        roomGroup: UpdateRoomGroupItem
    ): Observable<DataResponse<unknown>> {
        const { groupId, ...other } = roomGroup;
        return this.api.put<DataResponse<unknown>>(
            `api/v1/room-groups/${groupId}`,
            other
        );
    }

    public create(
        roomGroup: CreateRoomGroupItem
    ): Observable<DataResponse<string>> {
        return this.api.post<DataResponse<string>>(
            'api/v1/room-groups',
            roomGroup
        );
    }

    public delete(groupId: string): Observable<IResponse> {
        return this.api.delete<IResponse>(`api/v1/room-groups/${groupId}`);
    }
}
