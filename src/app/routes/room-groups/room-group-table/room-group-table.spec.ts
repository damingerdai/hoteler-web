import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { HotToastService } from '@ngxpert/hot-toast';
import { of } from 'rxjs';
import { RoomGroupData } from 'src/app/core/services/room-group';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
    RoomGroup,
    RoomGroupWithCountRows,
} from 'src/app/core/models/room-groups';
import { RoomGroupTable } from './room-group-table';

describe('RoomGroupTable', () => {
    let component: RoomGroupTable;
    let fixture: ComponentFixture<RoomGroupTable>;
    let dialog: MatDialog;
    let roomGroupApiMock: { delete: ReturnType<typeof vi.fn> };
    let toastMock: Record<'success' | 'error', ReturnType<typeof vi.fn>>;

    const roomGroup: RoomGroup = {
        id: 'group-1',
        type: 'FLOOR',
        code: 'F1',
        name: '一楼',
        sortOrder: 1,
        active: true,
    };

    beforeEach(async () => {
        roomGroupApiMock = {
            delete: vi.fn().mockReturnValue(of({ status: 200 })),
        };
        toastMock = {
            success: vi.fn(),
            error: vi.fn(),
        };
        await TestBed.configureTestingModule({
            imports: [RoomGroupTable],
            providers: [
                {
                    provide: RoomGroupData,
                    useValue: roomGroupApiMock,
                },
                {
                    provide: HotToastService,
                    useValue: toastMock,
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(RoomGroupTable);
        component = fixture.componentInstance;
        dialog = fixture.debugElement.injector.get(MatDialog);
        fixture.componentRef.setInput(
            'roomGroups',
            [] as unknown as RoomGroupWithCountRows
        );
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should delete the room group after confirmation', () => {
        vi.spyOn(dialog, 'open').mockReturnValue({
            afterClosed: () => of(true),
        } as unknown as MatDialogRef<unknown>);
        const deleted = vi.fn();
        component.deleted.subscribe(deleted);

        component.openDeleteRoomGroupDialog(roomGroup);

        expect(roomGroupApiMock.delete).toHaveBeenCalledWith(roomGroup.id);
        expect(toastMock.success).toHaveBeenCalled();
        expect(deleted).toHaveBeenCalled();
    });

    it('should not delete the room group when confirmation is cancelled', () => {
        vi.spyOn(dialog, 'open').mockReturnValue({
            afterClosed: () => of(false),
        } as unknown as MatDialogRef<unknown>);

        component.openDeleteRoomGroupDialog(roomGroup);

        expect(roomGroupApiMock.delete).not.toHaveBeenCalled();
    });
});
